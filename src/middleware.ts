import { NextResponse, type NextRequest } from "next/server";

// /admin と /dashboard は内部資料のため Basic 認証で保護する。
// ユーザー名・パスワードは環境変数 ADMIN_USER / ADMIN_PASSWORD から読む。
// 未設定の場合は fail closed（401 を返し、素通ししない）。

function unauthorized() {
  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="agri-guide-admin", charset="UTF-8"' },
  });
}

// 長さの違いで早期終了しない単純な比較（タイミング攻撃への最低限の配慮）
function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export function middleware(request: NextRequest) {
  const expectedUser = process.env.ADMIN_USER;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  // 環境変数が未設定なら誰も通さない
  if (!expectedUser || !expectedPassword) {
    return unauthorized();
  }

  const header = request.headers.get("authorization") ?? "";
  const [scheme, encoded] = header.split(" ");
  if (scheme !== "Basic" || !encoded) {
    return unauthorized();
  }

  let decoded: string;
  try {
    decoded = atob(encoded);
  } catch {
    return unauthorized();
  }
  const separator = decoded.indexOf(":");
  if (separator < 0) {
    return unauthorized();
  }
  const user = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);

  if (!safeEqual(user, expectedUser) || !safeEqual(password, expectedPassword)) {
    return unauthorized();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*"],
};
