import crypto from "node:crypto";

/** Same scrypt format as src/lib/auth.ts (kept separate so scripts don't import Next.js modules). */
export function hashPasswordForScript(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}
