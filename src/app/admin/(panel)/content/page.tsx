import { SettingsForm } from "@/components/admin/AdminForms";
import { PageHeader, Panel } from "@/components/admin/ui";
import { defaultSettings, mergeSettings, type EditableSettings } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { listSubscribers, readSetting } from "@/lib/repos/content";
import { subscriberCount } from "@/lib/repos/stats";

export const metadata = { title: "Content" };

export default async function AdminContent() {
  await requireAdmin("manageContent");
  const saved = await readSetting<Partial<EditableSettings>>("site");
  const merged = mergeSettings(saved);
  const settings: EditableSettings = {
    ...merged,
    social: ["Instagram", "Facebook", "YouTube", "X", "LinkedIn"].map((label) => saved?.social?.find((s) => s.label === label) ?? defaultSettings.social.find((s) => s.label === label) ?? { label: label as EditableSettings["social"][number]["label"], href: null }),
  };
  const [count, subs] = await Promise.all([subscriberCount(), listSubscribers(50)]);
  return (
    <>
      <PageHeader title="Content" description="Announcement bar, homepage banner, contact details, WhatsApp and social links. Changes go live immediately." />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel><SettingsForm initial={settings} /></Panel>
        <div className="space-y-6">
          <Panel title="Newsletter">
            <p className="text-sm text-ink/70"><strong>{count}</strong> subscribed</p>
            <ul className="mt-3 max-h-80 divide-y divide-forest/10 overflow-y-auto text-sm">
              {subs.map((s) => <li key={s.email} className="flex justify-between py-1.5"><span>{s.email}</span><span className="text-xs text-ink/45">{new Date(s.created_at).toLocaleDateString("en-IN")}</span></li>)}
            </ul>
          </Panel>
          <Panel title="Elsewhere">
            <ul className="list-disc space-y-1 pl-5 text-sm text-ink/70">
              <li>Featured collections: the &ldquo;Featured&rdquo; flag on products, plus category banners and images in Categories.</li>
              <li>Recipes: the Recipes section of this admin.</li>
              <li>Policies: <code>src/app/(store)/policies</code>.</li>
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
