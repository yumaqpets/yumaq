import Link from "next/link";

export const instant = false;

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-1 items-center justify-center bg-white px-4">
      <div className="text-center">
        <p className="text-6xl font-bold text-brand-navy">404</p>
        <h1 className="mt-4 text-2xl font-bold text-brand-navy">Səhifə tapılmadı</h1>
        <p className="mt-2 text-slate-500">Axtardığınız səhifə mövcud deyil və ya köçürülüb.</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-brand-orange px-7 py-3 text-sm font-semibold text-white transition hover:brightness-110"
        >
          Ana səhifəyə qayıt
        </Link>
      </div>
    </main>
  );
}
