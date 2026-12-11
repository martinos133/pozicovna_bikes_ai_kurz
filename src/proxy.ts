import { NextResponse, type NextRequest } from "next/server";

/** Admin je chránený HTTP Basic Auth. Heslo nastavte v .env.local ako ADMIN_PASSWORD. */
export function proxy(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  const header = request.headers.get("authorization") ?? "";
  if (password && header.startsWith("Basic ")) {
    const decoded = atob(header.slice(6));
    if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
  }
  return new NextResponse(password ? "Prístup zamietnutý" : "Nastavte ADMIN_PASSWORD v .env.local", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Slapaj admin", charset="UTF-8"' },
  });
}

export const config = { matcher: ["/admin/:path*"] };
