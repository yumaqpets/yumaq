<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Yumaq — layihə qaydaları

Ev heyvanları qrumer salonu üçün sayt. Brend: **Yumaq**. Dizayn dili: tünd teal/navy fon,
parlaq teal vurğu, narıncı CTA. Bütün interfeys mətnləri **Azərbaycan dilindədir**.

## Rezervasiya qaydası (dəyişməz)

- Sayt daxilində **rezervasiya səhifəsi yaradılmır** (`/reserve`, booking formu, tarix/saat
  seçimi, double-booking məntiqi — heç biri).
- Saytdakı hər "Rezerv Et" düyməsi xarici platformaya gedir:
  `https://link.rezneed.com/yumaqpets` (yeni tabda).
- Tək mənbə: `src/lib/site.ts` → `RESERVE_URL`. Komponent: `src/components/reserve-button.tsx`.
- Heç bir yerdə linki hard-code etmə və öz `<a href>`-ini yazma.

## Texnologiya

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 8 (PostgreSQL) ·
NextAuth (admin). Şərti: `@/` → `src/`.

## Prisma 8 qeydi

Bu layihədə Prisma **8** işlədilir — `prisma migrate dev` **YOXDUR**. Miqrasiya axını:

```bash
npx prisma contract emit              # kontraktı dəyişdikdən sonra
npx prisma migration plan --name <ad> # miqrasiya faylını yaz
npx prisma db migrate                 # tətbiq et
npx prisma db verify                  # marker + sxem uyğunluğunu yoxla
```

- Kontrakt mənbəyi: `src/prisma/contract.prisma` (ilk sətri `// use prisma-8`).
  `contract.json` / `contract.d.ts` **generated**-dir — əl ilə redaktə etmə.
- `prisma.config.ts` `definePrismaConfig({ orm: ormConfig({...}) })` zərf formasındadır
  (`@prisma/cli-engine` + `@prisma/orm-postgres/config`). Yastı `defineConfig` işləmir.
- Prisma 8 PSL fərqləri: native tip atributları `@db.X` **yoxdur** (yerinə `X(...)`),
  timestamp-lər `temporal.CreatedAt` / `temporal.UpdatedAt`, `@default(cuid())` əvəzinə
  `@onCreate(uuid(7))`, enumlar `@@type("pg/text@1")` kodeki ilə.
- Sorğu API-si: `db.orm.public.<Model>` (məs. `db.orm.public.Service`), `.all()`,
  `.where({...}).first()`, `.create({...})`; skript sonunda `await db.close()`.

## Yerli verilənlər bazası (dev)

Bu maşında **docker daemon yoxdur və root icazəsi yoxdur**, ona görə PostgreSQL
`embedded-postgres` paketinin binary-ləri ilə birbaşa işlədilir (PostgreSQL 18.6):

```bash
npm run db:init     # .pgdata yarat + serveri başlat + "yumaq" bazasını yarat
npm run db:start    # / db:stop / db:status
npm run db:smoke    # real yazıb-oxuma testi
```

- Data qovluğu: `.pgdata` (git-ə düşmür). Port 5432, istifadəçi `postgres`.
- `psql` binary-si yoxdur — bazaya yalnız `pg` modulu / Prisma ilə girilir.
- Production üçün Docker + real PostgreSQL nəzərdə tutulur; bu yalnız dev üçündür.

## Next.js 16 qeydi (Cache Components)

`next.config.ts`-də `cacheComponents: true` var. Bu rejimdə `export const dynamic = "force-dynamic"`
**işləmir** (build xətası verir). Baza oxuyan səhifələr üçün:

- `src/lib/data.ts`-dəki hər oxuma `await connection()` ilə başlayır;
- səhifədə `export const instant = false;` yazılır (bloklayan, prerender olunmayan marshrut).

URL parametrləri yoxdur — `connection()` onsuz da kifayət edir; `instant = false` isə
prerender cəhdinin build-i pozmasının qarşısını alır.

## Cari vəziyyət (noyabr 2026)

İşləyir və yoxlanılıb: ana səhifə (`/`) və `/qalereya` — naviqasiya, hero, xidmətlər
(DB-dən), 4 addımlı proses, qalereya (DB-dən), rəylər (DB-dən), CTA zolağı, əlaqə
forması + `POST /api/contact` (DB-yə yazır, zod validasiyası ilə).

Təsdiq gözləyən mətnlər (kodda `TODO(təsdiq)` ilə işarələnib):
naviqasiya etiketləri, hero başlığı/mətni, alt CTA mətni. Figma faylı yalnız baxış
rejimindədir və bulud səhifələri 403 qaytarır — bu mətnlər ekrandan oxuna bilmədi.

Hələ yox: real fotolar (hero + qalereya — hazırda SVG yer tutucular), admin panel,
Docker/deploy.

Faydalı əmrlər: `npm run db:init|db:status|db:stop|db:smoke`, `npm run contract:emit`,
`npm run migrate`, `npm run db:verify`, `npx tsx scripts/seed.mts`,
`npx tsx scripts/db-stats.mts`.
