import Link from "next/link";
import { SignInForm } from "@/components/reputation/sign-in-form";

export default function ReputationLoginPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5 py-10">
      <section className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-9">
        <Link href="/" className="text-sm font-semibold text-muted hover:text-ink">Beemo</Link>
        <h1 className="mt-7 font-display text-3xl font-semibold tracking-[-0.04em]">Reputación Online</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Ingresá con tu cuenta para administrar las opiniones de tus negocios.</p>
        <SignInForm />
      </section>
    </main>
  );
}
