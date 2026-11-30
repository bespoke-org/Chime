import { NextResponse } from "next/server";

import { createAuthSession, setAuthSessionCookie } from "@/lib/auth-session";
import { DEV_TEST_USER_ID, isDevTestUserEnabled } from "@/lib/dev-test-user";

export async function POST(request: Request) {
  if (!isDevTestUserEnabled()) {
    return new NextResponse(null, { status: 404 });
  }

  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  if (!/^127\.0\.0\.1(?::\d+)?$/.test(host) || origin !== `http://${host}`) {
    return new NextResponse(null, { status: 403 });
  }

  try {
    const { sessionToken, expires } = await createAuthSession(DEV_TEST_USER_ID);
    const response = new NextResponse(null, {
      status: 303,
      headers: { Location: "/dashboard" },
    });

    setAuthSessionCookie(response, sessionToken, expires);

    return response;
  } catch (error) {
    console.error("Development test user sign-in failed", error);
    return new NextResponse(null, {
      status: 303,
      headers: { Location: "/?error=DevTestUserSignIn" },
    });
  }
}
