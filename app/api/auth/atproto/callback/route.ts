import { NextRequest, NextResponse } from "next/server";

import {
  completeAtprotoSignIn,
  getAtprotoRedirectUrl,
} from "@/lib/atproto-auth";
import { setAuthSessionCookie } from "@/lib/auth-session";
import { SignInNotAllowedError } from "@/lib/sign-in-allowlist";

export const runtime = "nodejs";

function redirectWithError(error: string) {
  const url = getAtprotoRedirectUrl("/");
  url.searchParams.set("authError", error);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  try {
    const result = await completeAtprotoSignIn(request.nextUrl.searchParams);
    const response = NextResponse.redirect(
      getAtprotoRedirectUrl(result.callbackUrl),
    );

    setAuthSessionCookie(response, result.sessionToken, result.expires);

    return response;
  } catch (error) {
    if (error instanceof SignInNotAllowedError) {
      return redirectWithError("not_allowed");
    }

    console.error("ATProto sign-in callback failed", error);
    return redirectWithError("callback_failed");
  }
}
