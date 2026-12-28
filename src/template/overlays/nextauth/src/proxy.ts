import { authConfig } from "@/auth.config";
import NextAuth from "next-auth";

// Built from the shared config only, so providers and adapters
// are not loaded on every request.
export default NextAuth(authConfig).auth;

export const config = {
  // Run on everything except api routes, Next internals, and static files
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
