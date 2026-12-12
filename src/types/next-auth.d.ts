import "next-auth";

declare module "next-auth" {
  interface Session {
    user?: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: "ADMIN" | "CUSTOMER";
    };
  }

  interface User {
    role?: "ADMIN" | "CUSTOMER";
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    role?: "ADMIN" | "CUSTOMER";
  }
}
