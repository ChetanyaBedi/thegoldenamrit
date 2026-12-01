import { UserForm, UserToggle } from "@/components/admin/AdminForms";
import { PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { requireAdmin, ROLE_LABEL } from "@/lib/auth";
import { listAdmins } from "@/lib/repos/users";

export const metadata = { title: "Admin users" };

export default async function AdminUsers() {
  const me = await requireAdmin("manageUsers");
  const users = await listAdmins();
  return (
    <>
      <PageHeader title="Admin users" description="Role-based access: Staff handle orders; Managers also run the catalogue, coupons, reviews and content; Owners manage users." />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Users">
          <ul className="divide-y divide-forest/10 text-sm">
            {users.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold text-forest">{u.name} {u.id === me.id && <span className="text-xs font-normal text-ink/45">(you)</span>}</p>
                  <p className="text-xs text-ink/55">{u.email} · {ROLE_LABEL[u.role]} · last sign-in {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString("en-IN") : "never"}</p>
                </div>
                <div className="flex items-center gap-3"><StatusPill status={u.active ? "approved" : "cancelled"} />{u.id !== me.id && <UserToggle id={u.id} active={u.active} />}</div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Add a user"><UserForm /></Panel>
      </div>
    </>
  );
}
