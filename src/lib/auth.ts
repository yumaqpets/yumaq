import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/prisma/db";
/** NextAuth konfiqurasiyası — yalnız AdminUser cədvəlindəki hesablar daxil ola bilər. */
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/admin/login" },
  providers: [
    CredentialsProvider({
      name: "Admin",
      credentials: {
        email: { label: "E-poçt", type: "email" },
        password: { label: "Şifrə", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const email = credentials.email.toLowerCase().trim();
          const user = await db.orm.public.AdminUser.where({ email, active: true }).first();
          if (!user) return null;

          const ok = await bcrypt.compare(credentials.password, user.password);
          if (!ok) return null;

          return {
            id: user.id,
            email: user.email,
            name: user.name ?? user.email,
            role: (user.role as string) ?? "admin",
            groomerId: (user.groomerId as string) ?? undefined,
          };
        } catch (error) {
          console.error("[auth] authorize uğursuz:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role ?? "admin";
        token.groomerId = (user as { groomerId?: string }).groomerId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = (token.role as string) ?? "admin";
        session.user.groomerId = token.groomerId as string | undefined;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
