import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const cookieName = "mondegreendle-admin";
const sessionAgeMs = 8 * 60 * 60 * 1_000;
export const adminConfigurationMessage = "Set the admin passcode and a session secret of at least 32 characters to enable sign-in.";

function adminCredentials() {
  const passcode = process.env.ADMIN_PASSCODE;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!passcode?.trim() || !secret || secret.length < 32) return null;
  return { passcode, secret };
}

function signExpiry(expires: number, credentials: { passcode: string; secret: string }) {
  // Changing either credential invalidates existing sessions.
  return createHmac("sha256", credentials.secret)
    .update(JSON.stringify([cookieName, expires, credentials.passcode]))
    .digest("base64url");
}

export function isAdminConfigured(): boolean {
  return adminCredentials() !== null;
}

export async function signInAdmin(passcode: string): Promise<boolean> {
  const credentials = adminCredentials();
  if (!credentials) return false;

  const submitted = createHash("sha256").update(passcode).digest();
  const expected = createHash("sha256").update(credentials.passcode).digest();
  if (!timingSafeEqual(submitted, expected)) return false;

  const expires = Date.now() + sessionAgeMs;
  (await cookies()).set(cookieName, `${expires}.${signExpiry(expires, credentials)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
  return true;
}

export async function hasAdminSession(): Promise<boolean> {
  const token = (await cookies()).get(cookieName)?.value;
  const credentials = adminCredentials();
  const match = token?.match(/^(\d+)\.([A-Za-z0-9_-]{43})$/);
  if (!credentials || !match) return false;

  await io();
  const expires = Number(match[1]);
  if (!Number.isSafeInteger(expires) || expires <= Date.now()) return false;

  const expected = signExpiry(expires, credentials);
  return timingSafeEqual(Buffer.from(match[2]), Buffer.from(expected));
}

export async function requireAdmin(): Promise<void> {
  if (!(await hasAdminSession())) redirect("/admin");
}

export async function clearAdminSession(): Promise<void> {
  (await cookies()).delete(cookieName);
}
