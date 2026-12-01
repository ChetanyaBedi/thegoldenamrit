"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-4 border border-forest/10 bg-ivory p-6 shadow-sm">
      <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">
        Email
        <input name="email" type="email" autoComplete="username" required className="mt-1.5 h-11 w-full border border-forest/20 bg-white px-3 text-sm normal-case tracking-normal focus:border-gold" />
      </label>
      <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">
        Password
        <input name="password" type="password" autoComplete="current-password" required className="mt-1.5 h-11 w-full border border-forest/20 bg-white px-3 text-sm focus:border-gold" />
      </label>
      {state && !state.ok && <p role="alert" className="text-sm text-brown">{state.error}</p>}
      <Button type="submit" variant="secondary" className="w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
