# yumaqpets.az — Firebase + Cloudflare köçürmə planı

Bu sənəd cari stack-i Firebase App Hosting + Cloudflare-ə köçürməyi təsvir edir.
**Həlledici fakt: bu sayt statik deyil — server kodları var** (NextAuth admin,
/api/crm/* rezerv, /api/admin/* WhatsApp, Prisma→Supabase Postgres). Buna görə:

- ✗ **Firebase Hosting (statik)** — YOX. Server kodlarını işlədə bilməz.
- ✓ **Firebase App Hosting** — BƏLİ. Next.js SSR + API routes + Prisma işlədir.
  Amma **Google Cloud / Blaze billing** tələb edir (pulsuz Spark deyil).

---

## 1. Cari infrastruktur

| Bölmə | İndi | Nəyə keçir |
|---|---|---|
| Hosting/SSR | Netlify (@netlify/plugin-nextjs) | Firebase App Hosting (Cloud Run) |
| CDN | Netlify edge | Cloudflare (+ Netlify sönə bilər) |
| Domain | online.az (registrar) | DNS → Cloudflare |
| DB | Supabase Postgres (ulduz) | **Qalır** — Supabase dəyişmir |
| WhatsApp | Meta Cloud API → Supabase | Dəyişmir |
| GTM, Elfsight, Instagram/TikTok | statik scriptlər | Dəyişmir |

**Vacib: Supabase, WhatsApp, NextAuth məntiqi Firebase-ə aid DEYİL — bunlar
deploy mühitindən asılı deyil.** Firebase-ə yalnız Next.js deployment kodu keçir.

---

## 2. Firebase App Hosting üçün lazımlar

1. **Google Cloud account** + **Firebase layihəsi** (sən — mən edə bilmərəm, çünki
   sənin Google loginin tələb olunur; `gcloud auth login` sənin hesabındır).
2. **Blaze planı** (pul kartı) — App Hosting pulsuz Spark üstündə işləmir.
3. **App Hosting backend** yaratmaq (Firebase Console → Overview → Add app → App Hosting).
4. **Supabase env dəyərləri** — Firebase App Hosting **secrets** kimi.
5. **Cloudflare account** + domain-in DNS-ni Cloudflare-ə (online.az tərəfdə) köçürmək.

---

## 3. Addımlar

### Addım A — Firebase hazırlığı (sən edirsən)
```
1. console.firebase.google.com → Create project → yumaqpets
2. Upgrade → Blaze (billing aktiv et)
3. Overview → Add app → App Hosting → yeni backend (repo-ya bağla)
4. Bunları de: GitHub repo URL-i (hazırda repo yoxdur — əvvəl push etməliyik)
```
> Repo yoxdur. Firebase App Hosting Git-dən deploy edir; hazırda NETLIFY manual deploy istifadə edirik.
> Ya (a) yumaq kodunu GitHub-a push etmək, ya da (b) Firebase-də CI/CD olmadan
> CLI ilə manuel deploy (App Hosting bundle yükləmək).

### Addım B — Supabase env → Firebase secrets
Firebase Console → App Hosting → Edit backend → Environment → bunları əlavə et:
- `DATABASE_URL` (6543 pgbouncer)
- `DIRECT_URL` (5432)
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL=https://yumaqpets.az`
- `NEXT_PUBLIC_APP_URL=https://yumaqpets.az`
- `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID=587742783993797`,
  `WHATSAPP_TEMPLATE_APPROVED`

### Addım C — apphosting.yaml nəzərdən keçir
`deploy/firebase-cloudflare/apphosting.yaml` — build command `prisma generate && npm run build`,
output `.next`. Supabase prod DB-yə bağlanır (Locaal PG deyil).

### Addım D — Cloudflare
1. cloudflare.com → hesab aç → **Add site** → `yumaqpets.az`
2. Cloudflare sən 2 nameserver verir (ns1.cloudflare.com, ns2.cloudflare.com)
3. **online.az** (registrar panel) → bu nameserverləri tətbiq et
4. Cloudflare → DNS → record:
   - `yumaqpets.az` CNAME (or) → Firebase App Hosting cloud run URL
   - `www` → CNAME → `yumaqpets.az`
   - Proxy = orange cloud (Cloudflare edge sürət + DDoS)
5. SSL → Full
6. Əgər www redirect istəsən: Cloudflare → Redirect Rules (optional, _redirects alternatividir)

### Addım E — deploy
```
# Firebase CLI quraşdır
cd /opt/data/projects/yumaq
npm i -D firebase-tools

# login — SƏN etməlisən (brauzer Google hesabınla)
npx firebase login

firebase projects:list
# App Hosting deploy:
npx firebase deploy --only apphosting
```

---

## 4. Risklər / məhdudiyyətlər

- **Firebase App Hosting pulludur** — Cloud Run + Cloud Build hesab olunur. Kiçik trafikdə
  cyan az (~1–3$/ay), amma Netlify ilə müqayisə edilməli.
- **Next.js 16 + Firebase App Hosting uyğunluğu**: Next.js SSR App Hosting-də dəstəklənir,
  amma versiya 16 yeni — ilk dəflə sınaq olmasa dar büdcə, köçməzdən əvvəl hazırki Netlify
  saxla (fallback).
- **`instant = false`** (/admin, /api) — App Hosting Dynamic runtime tələb edir; konfiq bunu
  qoruyur.
- **www → apex redirect** — hazırda `_redirects` (Netlify). Firebase-də bunu ya Cloudflare
  Redirect Rules, ya da firebase.json redirects ilə edəcəyik.
- **DB dəyişmir** — Supabase qalır, migrasiya yoxdur.

---

## 5. Nəticə / tövsiyə

Sayt Netlify-də **canlı və tam işləyir**. Firebase App Hosting + Cloudflare köçmək
**mümkündür** amma:
1. **Google Cloud billing** + **Firebase layihə** + **GitHub repo push** + **Cloudflare hesab** lazımdır.
2. Köçürmə zamanı Netlify fallback kimi sahələr.

**Mənim tövsiyəm** (sürət/CDN məqsədinsə): Cloudflare-i **birbaşa Netlify qarşısına**
qoymaq — 10 dəqiqəlik, sıfır risk, Netlify-in edge CDN-inin üstünə Cloudflare CDN + DNS.
Firebase App Hosting yalnız "Netlify-dən tamamilə uzaqlaşmaq" istəsən məntiqlidir.

---

## 6. Növbəti addım (sənin qərarın)

Aşağıdakıları cavablandır:
1. Məqsəd sürət/CDN-dirsə → mən **Cloudflare-in Netlify qarşısında** qurulmasını edim (az risk, sürətli).
2. Tam Firebase migrasiyası istəyirsənsə → **GitHub repo URL** və **Firebase/Google
   login lazımdır** (sənin hesabın olduğu üçün mən login edə bilmirəm; push edib deploy edə bilərəm).
3. Domain-nin online.az-dan Cloudflare DNS-ə keçidi sənin tərəfində (registrar paneli) olur.
