import { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "vendor" | "kol" | "admin";
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    role: "vendor" | "kol" | "admin";
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role: "vendor" | "kol" | "admin";
  }
}
