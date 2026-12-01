import { connection } from "next/server";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Loader } from "@/components/ui/Loader";
import { requireAdmin } from "@/lib/auth";

/** Every admin page renders inside this gate: no valid session → redirect to /admin/login. */
async function Gate({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <AdminShell user={{ name: user.name, email: user.email, role: user.role }}>{children}</AdminShell>;
}

/** Marks the admin area as intentionally request-time (it depends on the session cookie). */
async function DynamicMarker() {
  await connection();
  return null;
}

export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Suspense>
        <DynamicMarker />
      </Suspense>
      <Suspense fallback={<Loader label="Loading admin" className="min-h-screen" />}>
        <Gate>{children}</Gate>
      </Suspense>
    </>
  );
}
