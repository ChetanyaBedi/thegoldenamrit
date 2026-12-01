import crypto from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { getAdminById, type AdminRole, type AdminUser } from "@/lib/repos/users";

/**
 * Admin authentication (server only).
 * - Passwords: scrypt with a per-user random salt.
 * - Sessions: an HMAC-SHA256 signed token (AUTH_SECRET) in an httpOnly, SameSite=Lax cookie.
 * - Every admin page, server action and admin API route re-validates the session and
 *   re-loads the user, so deactivated users lose access immediately.
 */

export const SESSION_COOKIE = "tga_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export const ROLE_LABEL: Record<AdminRole, string> = { owner: "Owner", manager: "Manager", staff: "Staff" };

/** What each role may do. Owners can do everything. */
export const PERMISSIONS = {
  viewDashboard: ["owner", "manager", "staff"],
  manageOrders: ["owner", "manager", "staff"],
  manageCatalog: ["owner", "manager"],
  manageCoupons: ["owner", "manager"],
  manageReviews: ["owner", "manager"],
  manageContent: ["owner", "manager"],
  manageUsers: ["owner"],
} as const satisfies Record<string, readonly AdminRole[]>;
export type Permission = keyof typeof PERMISSIONS;

export function can(role: AdminRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly AdminRole[]).includes(role);
}

export function authConfigured(): { ok: true } | { ok: false; reason: string } {
  if (!isDatabaseConfigured()) return { ok: false, reason: "DATABASE_URL is not set, so admin accounts can't be stored." };
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) {
    return { ok: false, reason: "AUTH_SECRET is missing or shorter than 32 characters." };
  }
  return { ok: true };
}

/* ── Passwords ───────────────────────────────────────────────────────── */

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = crypto.scryptSync(password, Buffer.from(saltB64, "base64"), expected.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(actual, expected);
}

/* ── Session tokens ──────────────────────────────────────────────────── */

interface SessionPayload {
  uid: string;
  exp: number;
}

function sign(data: string): string {
  return crypto.createHmac("sha256", process.env.AUTH_SECRET ?? "").update(data).digest("base64url");
}

export function createSessionToken(uid: string, now = Date.now()): string {
  const payload: SessionPayload = { uid, exp: Math.floor(now / 1000) + SESSION_TTL_SECONDS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readSessionToken(token: string | undefined, now = Date.now()): SessionPayload | null {
  if (!token || !process.env.AUTH_SECRET) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (typeof payload.uid !== "string" || payload.exp * 1000 < now) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(uid: string): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, createSessionToken(uid), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/* ── Guards ──────────────────────────────────────────────────────────── */

export async function getAdminSession(): Promise<AdminUser | null> {
  if (!authConfigured().ok) return null;
  const payload = readSessionToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const user = await getAdminById(payload.uid).catch(() => null);
  return user?.active ? user : null;
}

/** For admin pages: redirects to login when signed out, or to the dashboard when the role lacks access. */
export async function requireAdmin(permission: Permission = "viewDashboard"): Promise<AdminUser> {
  // Admin pages are always request-time: they depend on the session cookie and the current time.
  await connection();
  const user = await getAdminSession();
  if (!user) redirect("/admin/login");
  if (!can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

export class AuthError extends Error {
  constructor(message = "You don't have permission to do that.") {
    super(message);
    this.name = "AuthError";
  }
}

/** For server actions and admin API routes: throws instead of redirecting. */
export async function assertAdmin(permission: Permission): Promise<AdminUser> {
  const user = await getAdminSession();
  if (!user) throw new AuthError("Your session has expired. Please sign in again.");
  if (!can(user.role, permission)) throw new AuthError();
  return user;
}

/* ── Simple in-memory login throttle (per instance) ──────────────────── */

const attempts = new Map<string, { count: number; until: number }>();

export function loginThrottled(key: string, now = Date.now()): boolean {
  const a = attempts.get(key);
  return Boolean(a && a.count >= 5 && a.until > now);
}

export function recordLoginFailure(key: string, now = Date.now()): void {
  const a = attempts.get(key);
  const count = a && a.until > now ? a.count + 1 : 1;
  attempts.set(key, { count, until: now + 15 * 60 * 1000 });
}

export function clearLoginFailures(key: string): void {
  attempts.delete(key);
}
