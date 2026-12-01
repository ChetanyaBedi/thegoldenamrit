import { Clock, Mail, MapPin, MessageCircle, Package, Phone, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { SampleNotice } from "@/components/ui/SampleNotice";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getSiteSettings } from "@/lib/storefront";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with The Golden Amrit for product questions, order support and general enquiries.",
  alternates: { canonical: "/contact" },
};

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-5 border-b border-forest/10 py-6">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/50 text-gold-deep">{icon}</span>
      <div>
        <p className="eyebrow text-[0.62rem] text-ink/55">{label}</p>
        <div className="mt-1.5 text-lg text-forest">{children}</div>
      </div>
    </div>
  );
}

const missing = (what: string) => <span className="text-base text-ink/45">[Add {what} in Admin → Content]</span>;

export default async function ContactPage() {
  const { contact } = await getSiteSettings();
  const wa = (msg: string) => whatsappLink(contact.whatsapp, msg);
  const waOptions = [
    { icon: <ShoppingBag className="h-4 w-4" />, title: "Product enquiry", body: "Questions about a product, pack size or how to use it.", href: wa("Hello! I have a question about one of your products.") },
    { icon: <Package className="h-4 w-4" />, title: "Order support", body: "Help with an order you've placed. Please keep your order number handy.", href: wa("Hello! I need help with my order. My order number is: ") },
    { icon: <MessageCircle className="h-4 w-4" />, title: "General enquiry", body: "Anything else, including wholesale and gifting.", href: wa("Hello The Golden Amrit, I have an enquiry.") },
  ];

  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <div className="grid gap-16 lg:grid-cols-2">
        <div>
          <SectionHeading as="h1" eyebrow="Contact" title="We'd love to hear from you" intro="Questions about a product, an order, or gifting? Reach us through any of the channels here." />
          {waOptions[0].href ? (
            <ul className="mt-10 space-y-3">
              {waOptions.map((o) => (
                <li key={o.title}>
                  <a href={o.href!} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4 border border-forest/10 p-5 transition-colors hover:border-gold/60 hover:bg-gold/5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest text-gold">{o.icon}</span>
                    <span>
                      <span className="block font-display text-2xl text-forest">{o.title} on WhatsApp</span>
                      <span className="text-sm text-ink/60">{o.body}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <SampleNotice className="mt-10">WhatsApp enquiries (product, order support, general) appear here once a WhatsApp number is set in Admin → Content or the WHATSAPP_NUMBER environment variable.</SampleNotice>
          )}
        </div>
        <div>
          <Row icon={<Mail className="h-4 w-4" />} label="Email">{contact.email ? <a href={`mailto:${contact.email}`} className="hover:text-gold-deep">{contact.email}</a> : missing("business email")}</Row>
          <Row icon={<Phone className="h-4 w-4" />} label="Phone">{contact.phone ? <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-gold-deep">{contact.phone}</a> : missing("phone number")}</Row>
          <Row icon={<MapPin className="h-4 w-4" />} label="Address">{contact.address ?? missing("business address")}</Row>
          <Row icon={<Clock className="h-4 w-4" />} label="Hours">{contact.hours ?? missing("support hours")}</Row>
          {(!contact.email || !contact.phone || !contact.address) && (
            <SampleNotice className="mt-6">Contact details are intentionally left blank rather than invented. They can be filled in from the admin panel.</SampleNotice>
          )}
        </div>
      </div>
    </Container>
  );
}
