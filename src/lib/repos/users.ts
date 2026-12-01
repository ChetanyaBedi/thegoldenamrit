import crypto from "node:crypto";
import { query } from "@/lib/db";

export type AdminRole = "owner" | "manager" | "staff";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

interface Row {
  id: string; email: string; name: string; role: AdminRole; active: boolean; password_hash: string;
  created_at: Date; last_login_at: Date | null;
}

const toUser = (r: Row): AdminUser => ({
  id: r.id, email: r.email, name: r.name, role: r.role, active: r.active,
  createdAt: new Date(r.created_at).toISOString(), lastLoginAt: r.last_login_at ? new Date(r.last_login_at).toISOString() : null,
});

export async function findAdminForLogin(email: string): Promise<(AdminUser & { passwordHash: string }) | null> {
  const rows = await query<Row>(`SELECT * FROM admin_users WHERE email = $1`, [email.trim().toLowerCase()]);
  return rows[0] ? { ...toUser(rows[0]), passwordHash: rows[0].password_hash } : null;
}

export async function getAdminById(id: string): Promise<AdminUser | null> {
  const rows = await query<Row>(`SELECT * FROM admin_users WHERE id = $1`, [id]);
  return rows[0] ? toUser(rows[0]) : null;
}

export async function listAdmins(): Promise<AdminUser[]> {
  return (await query<Row>(`SELECT * FROM admin_users ORDER BY created_at`)).map(toUser);
}

export async function createAdmin(u: { email: string; name: string; role: AdminRole; passwordHash: string }): Promise<string> {
  const id = crypto.randomUUID();
  await query(`INSERT INTO admin_users (id, email, name, role, password_hash) VALUES ($1,$2,$3,$4,$5)`, [
    id, u.email.trim().toLowerCase(), u.name.trim(), u.role, u.passwordHash,
  ]);
  return id;
}

export async function setAdminActive(id: string, active: boolean): Promise<void> {
  await query(`UPDATE admin_users SET active = $2 WHERE id = $1`, [id, active]);
}

export async function touchLogin(id: string): Promise<void> {
  await query(`UPDATE admin_users SET last_login_at = now() WHERE id = $1`, [id]);
}

export async function activeOwnerCount(): Promise<number> {
  const rows = await query<{ n: string }>(`SELECT count(*) AS n FROM admin_users WHERE role = 'owner' AND active`);
  return Number(rows[0]?.n ?? 0);
}
