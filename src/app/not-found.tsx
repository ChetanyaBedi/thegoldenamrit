import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <p className="eyebrow mt-6 text-gold-deep">404 · Page not found</p>
      <h1 className="text-5xl text-forest">This pinch went astray.</h1>
      <p className="max-w-md text-ink/60">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <div className="flex flex-wrap justify-center gap-4">
        <ButtonLink href="/">Back to Home</ButtonLink>
        <ButtonLink href="/shop" variant="secondary">Shop the Collection</ButtonLink>
      </div>
    </div>
  );
}
