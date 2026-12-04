import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: "CLIENT" | "PROFESSIONAL";
      profileSlug?: string | null;
    };
  }

  interface User {
    id: string;
    role: "CLIENT" | "PROFESSIONAL";
    profileSlug?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "CLIENT" | "PROFESSIONAL";
    profileSlug?: string | null;
  }
}
