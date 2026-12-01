import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/ui/Logo";
import { authConfigured } from "@/lib/auth";
import { connection } from "next/server";

async function LoginGate() {
  await connection();
  const config = authConfigured();
  return config.ok ? (
    <LoginForm />
  ) : (
    <p className="border border-brown/30 bg-parchment/70 p-4 text-sm text-brown">
      Admin sign-in is disabled: {config.reason} See README → &ldquo;Admin dashboard&rdquo;.
    </p>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-10 text-center text-4xl text-forest">Admin sign in</h1>
        <div className="mt-8">
          <Suspense fallback={null}>
            <LoginGate />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
