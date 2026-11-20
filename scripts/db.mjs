#!/usr/bin/env node
/**
 * Yerli PostgreSQL serverini idarə edir (yalnız development üçün).
 *
 * Bu layihədə docker daemon-u və root icazəsi yoxdur, ona görə PostgreSQL
 * `embedded-postgres` paketinin gətirdiyi binaries ilə birbaşa işlədilir.
 * Binar yol: node_modules/@embedded-postgres/linux-x64/native/bin
 *
 * İstifadə:
 *   node scripts/db.mjs init     # data qovluğunu yarat + serveri başlat + baza yarat
 *   node scripts/db.mjs start    # serveri başlat (data varsa)
 *   node scripts/db.mjs stop     # serveri dayandır
 *   node scripts/db.mjs status   # vəziyyət
 *   node scripts/db.mjs reset    # data qovluğunu sil və sıfırdan qur (DESTRUCTIVE)
 *
 * Qeyd: bu paketdə `psql`/`createdb` yoxdur — baza `pg` modulu ilə yaradılır.
 */
import { spawnSync } from "node:child_process";
import { existsSync, rmSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NATIVE = path.join(
  ROOT,
  "node_modules/@embedded-postgres/linux-x64/native",
);
const BIN = path.join(NATIVE, "bin");
const DATA_DIR = path.join(ROOT, ".pgdata");
const LOG_FILE = path.join(DATA_DIR, "postgres.log");
/** initdb data qovluğunun boş olmasını tələb edir — pwfile onun xaricində saxlanılır. */
const PW_FILE = path.join(ROOT, ".pgpwfile");

const PORT = process.env.PGPORT ?? "5432";
const DB_NAME = process.env.PGDATABASE ?? "yumaq";
const DB_USER = "postgres";
const DB_PASSWORD = "postgres";

const env = {
  ...process.env,
  LD_LIBRARY_PATH: `${path.join(NATIVE, "lib")}:${process.env.LD_LIBRARY_PATH ?? ""}`,
};

function requireBinaries() {
  if (!existsSync(path.join(BIN, "pg_ctl"))) {
    console.error(
      `PostgreSQL binaries tapılmadı: ${BIN}\n` +
        `Əvvəlcə: npm install  (və "npm install-scripts approve @embedded-postgres/linux-x64")`,
    );
    process.exit(1);
  }
}

function pgCtl(args) {
  return spawnSync(path.join(BIN, "pg_ctl"), args, { env, encoding: "utf8" });
}

function run(label, cmd, args) {
  console.log(`→ ${label}`);
  const res = spawnSync(cmd, args, { env, stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`✘ Uğursuz: ${label} (exit ${res.status})`);
    process.exit(res.status ?? 1);
  }
}

function isRunning() {
  const res = pgCtl(["-D", DATA_DIR, "status"]);
  return res.status === 0;
}

function initCluster() {
  if (existsSync(path.join(DATA_DIR, "PG_VERSION"))) {
    console.log("→ Data qovluğu artıq initialised-dir, initdb atlanır.");
    return;
  }
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(PW_FILE, `${DB_PASSWORD}\n`, { mode: 0o600 });
  run("initdb (data qovluğu yaradılır)", path.join(BIN, "initdb"), [
    "-D",
    DATA_DIR,
    "-U",
    DB_USER,
    "--pwfile",
    PW_FILE,
    "--auth-host=scram-sha-256",
    "--auth-local=trust",
    "--encoding=UTF8",
    "--locale=C",
  ]);
  rmSync(PW_FILE, { force: true });
}

function start() {
  if (isRunning()) {
    console.log("→ Server artıq işləyir.");
    return;
  }
  run("postgres başladılır", path.join(BIN, "pg_ctl"), [
    "-D",
    DATA_DIR,
    "-l",
    LOG_FILE,
    "-o",
    `-p ${PORT} -h 127.0.0.1 -k /tmp`,
    "-w",
    "-t",
    "60",
    "start",
  ]);
}

function stop() {
  if (!isRunning()) {
    console.log("→ Server işləmir.");
    return;
  }
  run("postgres dayandırılır", path.join(BIN, "pg_ctl"), [
    "-D",
    DATA_DIR,
    "-m",
    "fast",
    "-w",
    "stop",
  ]);
}

async function ensureDatabase() {
  const { Client } = await import("pg");
  const client = new Client({
    host: "127.0.0.1",
    port: Number(PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: "postgres",
  });
  await client.connect();
  const found = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [
    DB_NAME,
  ]);
  if (found.rowCount === 0) {
    await client.query(`CREATE DATABASE "${DB_NAME}"`);
    console.log(`→ "${DB_NAME}" bazası yaradıldı.`);
  } else {
    console.log(`→ "${DB_NAME}" bazası artıq mövcuddur.`);
  }
  const version = await client.query("SELECT version()");
  console.log(`→ ${version.rows[0].version.split(" ").slice(0, 2).join(" ")}`);
  await client.end();
}

const command = process.argv[2] ?? "status";

requireBinaries();

switch (command) {
  case "init":
    initCluster();
    start();
    await ensureDatabase();
    console.log(
      `\n✔ Hazırdır → postgresql://${DB_USER}:***@127.0.0.1:${PORT}/${DB_NAME}`,
    );
    break;
  case "start":
    start();
    break;
  case "stop":
    stop();
    break;
  case "status":
    if (isRunning()) {
      const res = pgCtl(["-D", DATA_DIR, "status"]);
      console.log("✔ işləyir");
      console.log((res.stdout ?? "").trim());
    } else {
      console.log("✘ işləmir");
    }
    break;
  case "reset":
    stop();
    rmSync(DATA_DIR, { recursive: true, force: true });
    console.log("→ .pgdata silindi.");
    initCluster();
    start();
    await ensureDatabase();
    break;
  default:
    console.error(`Naməlum əmr: ${command}`);
    process.exit(2);
}
