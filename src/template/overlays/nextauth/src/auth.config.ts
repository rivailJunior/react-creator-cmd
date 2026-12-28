import type { NextAuthConfig } from "next-auth";

/**
 * Auth config shared between the proxy (src/proxy.ts)
 * and the main NextAuth instance (src/auth.ts).
 *
 * The proxy runs on every matched request, so keep this lightweight:
 * providers and database adapters belong in src/auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/signin",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtectedRoute = nextUrl.pathname.startsWith("/protected");
      if (isProtectedRoute && !isLoggedIn) {
        // Redirect unauthenticated users to the sign-in page
        return false;
      }
      return true;
    },
  },
  // Providers are added in src/auth.ts
  providers: [],
} satisfies NextAuthConfig;
