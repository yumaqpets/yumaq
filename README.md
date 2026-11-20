# Yumaq — Ev heyvanları qrumer salonu

Figma dizaynına əsaslanan, Azərbaycan dilində tam funksional qrumer salon veb-saytı.
**Next.js 16 + TypeScript + Tailwind CSS + Prisma 8 + PostgreSQL + NextAuth.**

## 🎯 Xüsusiyyətlər

- **Frontend** — Figma dizaynına uyğun responsive ana səhifə (hero, xidmətlər, necə işləyir, qalereya, rəylər, CTA, əlaqə) + ayrıca `/qalereya` səhifəsi.
- **Rezervasiya** — bütün "Rezerv Et" düymələri xarici platformaya açılır: `https://link.rezneed.com/yumaqpets` (yeni tab).
- **Backend** — Prisma 8 ORM + PostgreSQL.
- **Admin panel** (`/admin`) — qorunmuş giriş; xidmətlərin (qiymətlər, müddətlər), qalereyanın və əlaqə mesajlarının idarəsi.
- **Əlaqə formu** — mesajlar bazaya yazılır, admin panel-də oxunur/idarə olunur.
- **Təhlükəsizlik** — admin API-ləri sessiya ilə qorunur (authsız 401).
- **SEO + performans** — Next.js App Router, metadata/OG tags, statik generator, responsive.

## 🧱 Texnologiyalar

| Təbəqə | Texnologiya |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | Next.js API Routes, Prisma 8 (ORM), Zod |
| DB | PostgreSQL 16 |
| Auth | NextAuth (Credentials, bcrypt, JWT) |
| Deploy | Docker, Docker Compose, Caddy (auto-HTTPS) |

## 🚀 Lokal işə salma

```bash
# 1. Asılılıqlar
npm install
npm install-scripts approve prisma @prisma/engines @embedded-postgres/linux-x64  # npm12 scripts icazəsi

# 2. Konfiqurasiya
cp .env.example .env   # DATABASE_URL və s. düzəldin

# 3. Postgres (embedded, root/Docker tələb etmir)
npm run db:start

# 4. Migrasiya + məzmun + admin
npx prisma contract emit
npx prisma db migrate          # (migrate dev yoxdur — Prisma 8)
npx tsx scripts/seed.mts
npx tsx scripts/create-admin.mts

# 5. Dev server
npm run dev
```

Sayt: `http://localhost:3000` · Admin: `http://localhost:3000/admin/login`

**Defolt admin:** `admin@yumaq.az` / `admin123` (`.env`-də `ADMIN_EMAIL`/`ADMIN_PASSWORD` ilə dəyişin!)

## 🏗 Production build

```bash
npm run build
npm run start   # və ya: PORT=3001 node .next/standalone/server.js
```

## 🐳 Docker deploy (server)

```bash
# .env doldurun (DOMAIN, Postgres, NEXTAUTH_SECRET)
cp .env.example .env

# 1. Migrasiya + seed + admin (ilk dəfə)
docker compose --profile migrate run migrate

# 2. Tətbiq + verilənlər bazası + HTTPS
docker compose up -d --build
```

Caddy avtomatik Let's Encrypt sertifikatı alır (`DOMAIN` ya `your-domain.com`). Verilənlər bazası və sertifikatlar volumen-lərdə saxlanır.

## 📚 Scripts

| Əmr | İş |
|---|---|
| `npm run db:start/stop/status/reset` | Embedded Postgres |
| `npm run contract:emit` | Prisma 8 contract generasiyası |
| `npm run migrate` | DB migrasiyası |
| `npm run db:verify` | Schema/db uyğunluq yoxlaması |
| `npx tsx scripts/seed.mts` | Xidmət/rəy/qalereya seed |
| `npx tsx scripts/create-admin.mts` | Admin yaratma |
| `npm run db:smoke` | Verilənlər bazası smoke test |
