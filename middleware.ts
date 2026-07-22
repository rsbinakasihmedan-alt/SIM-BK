import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/logout"];

/**
 * Pages that only admin-level roles can access.
 * DRIVER will be redirected to /dashboard.
 */
const ADMIN_ONLY_PATHS = [
  "/kendaraan",
  "/bbm",
  "/laporan",
  "/perawatan",
  "/pengemudi",
  "/pengaturan",
];

/**
 * API routes that DRIVER cannot call.
 */
const ADMIN_ONLY_API_PATHS = [
  "/api/vehicles",
  "/api/fuel",
  "/api/maintenance",
  "/api/drivers",
  "/api/laporan",
  "/api/settings",
];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths & static assets
  if (
    PUBLIC_PATHS.some((p) => pathname.startsWith(p)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/public")
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get("simbk_token")?.value;

  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Verify token using jose (Edge-compatible)
  try {
    const { jwtVerify } = await import("jose");
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET ?? "fallback-dev-secret-change-in-production-32c"
    );
    const { payload } = await jwtVerify(token, secret);

    const role    = (payload.role as string) ?? "";
    const userId  = (payload.userId as string) ?? "";
    const email   = (payload.email as string) ?? "";

    // Role-based access control for DRIVER
    if (role === "DRIVER") {
      // Block admin-only page routes
      const blockedPage = ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p));
      if (blockedPage) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }

      // Block admin-only API routes
      const blockedApi = ADMIN_ONLY_API_PATHS.some((p) => pathname.startsWith(p));
      if (blockedApi) {
        return NextResponse.json(
          { success: false, error: "Akses tidak diizinkan" },
          { status: 403 }
        );
      }
    }

    // Inject user info into request headers
    const headers = new Headers(req.headers);
    headers.set("x-user-id",    userId);
    headers.set("x-user-role",  role);
    headers.set("x-user-email", email);

    return NextResponse.next({ request: { headers } });
  } catch {
    // Token invalid/expired
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Token expired" },
        { status: 401 }
      );
    }
    const res = NextResponse.redirect(new URL("/login", req.url));
    res.cookies.delete("simbk_token");
    return res;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
