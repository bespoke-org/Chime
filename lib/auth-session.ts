import { randomBytes } from "node:crypto";
import type { NextResponse } from "next/server";

import { db } from "@/lib/db";

const DEFAULT_SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

function getNextAuthSessionCookieName() {
  const url = process.env.NEXTAUTH_URL ?? process.env.ATPROTO_PUBLIC_URL ?? "";
  const secure =
    url.startsWith("https://") || process.env.NODE_ENV === "production";
  return secure
    ? "__Secure-next-auth.session-token"
    : "next-auth.session-token";
}

export function setAuthSessionCookie(
  response: NextResponse,
  sessionToken: string,
  expires: Date,
) {
  const cookieName = getNextAuthSessionCookieName();
  response.cookies.set(cookieName, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieName.startsWith("__Secure-"),
    path: "/",
    expires,
  });
}

export async function createAuthSession(userId: string) {
  const expires = new Date(Date.now() + DEFAULT_SESSION_MAX_AGE_SECONDS * 1000);
  const sessionToken = randomBytes(32).toString("hex");

  await db.session.create({ data: { sessionToken, userId, expires } });

  return { sessionToken, expires };
}
