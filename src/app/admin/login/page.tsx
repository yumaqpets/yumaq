import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const instant = false;

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-center text-2xl font-bold text-brand-navy">Yumaq</h1>
          <p className="mt-1 text-center text-sm text-slate-500">Admin panelinə daxil olun</p>
          <Suspense fallback={<div className="mt-8 h-40" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
