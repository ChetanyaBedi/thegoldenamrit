import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Emblem } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <Emblem className="h-16 w-16 opacity-80" />
      <p className="eyebrow mt-8 text-gold-deep">404 · Page not found</p>
      <h1 className="mt-4 text-5xl text-forest sm:text-6xl">This pinch went astray.</h1>
      <p className="mt-4 max-w-md text-ink/60">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <ButtonLink href="/">Back to Home</ButtonLink>
        <ButtonLink href="/shop" variant="secondary">
          Shop Hing
        </ButtonLink>
      </div>
    </Container>
  );
}
