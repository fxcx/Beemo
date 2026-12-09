"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchPlatformApi, platformApiJson } from "@/lib/reputation/platform-api";

export function SignInForm({ onSuccess }: { onSuccess?: () => void | Promise<void> } = {}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetchPlatformApi("/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        }),
      });
      const result = await platformApiJson<{ error?: string }>(response);
      if (!response.ok) {
        setError(result.error ?? "No pudimos validar esos datos. Revisá el email y la contraseña.");
        return;
      }
      if (onSuccess) {
        await onSuccess();
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("El acceso no está disponible en este momento. Intentá nuevamente más tarde.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 grid gap-5">
      <label className="grid gap-2 text-sm font-semibold">
        Email
        <input name="email" type="email" autoComplete="username" required maxLength={254} className="rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-ink focus:ring-4 focus:ring-brand/15" />
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={128} className="rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-ink focus:ring-4 focus:ring-brand/15" />
      </label>
      {error ? <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p> : null}
      <button disabled={busy} className="min-h-12 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-50">
        {busy ? "Ingresando…" : "Ingresar"}
      </button>
    </form>
  );
}
