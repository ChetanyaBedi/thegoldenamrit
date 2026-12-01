/**
 * Creates an admin user.
 * Usage:
 *   npm run admin:create -- --email you@example.com --name "Your Name" --role owner
 * The password is read from the ADMIN_PASSWORD environment variable, or asked for interactively.
 */
import { createInterface } from "node:readline/promises";
import { hashPasswordForScript } from "./password";
import { pool, query } from "../src/lib/db";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const name = arg("name")?.trim() ?? "Admin";
  const role = (arg("role") ?? "owner") as "owner" | "manager" | "staff";
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Pass a valid --email.");
  if (!["owner", "manager", "staff"].includes(role)) throw new Error("--role must be owner, manager or staff.");

  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    password = await rl.question("Password (min 12 characters): ");
    rl.close();
  }
  if (!password || password.length < 12) throw new Error("Password must be at least 12 characters.");

  await query(
    `INSERT INTO admin_users (id, email, name, role, password_hash) VALUES (gen_random_uuid(), $1, $2, $3, $4)
     ON CONFLICT (email) DO UPDATE SET name = $2, role = $3, password_hash = $4, active = TRUE`,
    [email, name, role, hashPasswordForScript(password)],
  );
  console.log(`✓ Admin ${email} (${role}) is ready. Sign in at /admin/login.`);
}

main()
  .catch((err) => {
    console.error("✗", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool().end());
