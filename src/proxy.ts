import { NextResponse, type NextRequest } from "next/server";

/**
 * Fast first gate for /admin: requests without a session cookie get a real HTTP
 * redirect to the login page before anything renders. This is defence in depth only —
 * every admin page, server action and admin API route still verifies the signed
 * session and the user's role on the server (src/lib/auth.ts).
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has("tga_admin")) {
    const url = new URL("/admin/login", request.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/((?!login).*)"],
};
