import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(_request: NextRequest) {
  // Allow all requests through to client-side pages.
  // The pages (/dashboard, /history, /login, /signup) use AuthProvider & useAuth()
  // with Supabase client-side session management (localStorage).
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/history/:path*",
    "/login",
    "/signup",
  ],
};

