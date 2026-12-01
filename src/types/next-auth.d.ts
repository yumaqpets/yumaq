import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      groomerId?: string;
    } & DefaultSession["user"];
  }

  interface User {
    role?: string;
    groomerId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: string;
    groomerId?: string;
  }
}
