"use client";

import { FormEvent, useState } from "react";
import { fetchPlatformApi, platformApiJson } from "@/lib/reputation/platform-api";

type Props = {
  slug: string;
  dedupeToken: string;
  googleReviewUrl: string | null;
};

const thankYouMessage = "¡Gracias por compartir tu experiencia! Tu opinión nos ayuda a mejorar. Si también querés compartirla en Google, podés hacerlo desde el siguiente enlace.";

export function ReviewForm({ slug, dedupeToken, googleReviewUrl }: Props) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submittedGoogleReviewUrl, setSubmittedGoogleReviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetchPlatformApi(`/v1/public/businesses/${encodeURIComponent(slug)}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment,
          dedupeToken,
          website: String(formData.get("website") ?? ""),
        }),
      });
      const result = await platformApiJson<{ error?: string; submitted?: boolean; googleReviewUrl?: string }>(response);
      if (!response.ok) {
        setError(result.error ?? "No pudimos recibir tu opinión. Probá de nuevo.");
        return;
      }
      if (!result.submitted || !result.googleReviewUrl) {
        setError("No pudimos confirmar la recepción de tu opinión. Probá nuevamente.");
        return;
      }
      setSubmittedGoogleReviewUrl(result.googleReviewUrl);
      setSubmitted(true);
    } catch {
      setError("No pudimos conectar con el servicio. Revisá tu conexión e intentá de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div role="status" className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-semibold">¡Gracias por tu opinión!</h2>
        <p className="mt-3 leading-7 text-muted">{thankYouMessage}</p>
        {submittedGoogleReviewUrl ?? googleReviewUrl ? (
          <a
            href={submittedGoogleReviewUrl ?? googleReviewUrl ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-black"
          >
            Compartir opinión en Google
          </a>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
      <h2 className="font-display text-2xl font-semibold">Contanos cómo fue tu experiencia</h2>
      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">Tu puntuación</legend>
        <div className="mt-2 flex gap-2" role="group" aria-label="Puntuación de 1 a 5 estrellas">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} ${value === 1 ? "estrella" : "estrellas"}`}
              aria-pressed={rating === value}
              className={`grid size-11 place-items-center rounded-xl border text-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${rating >= value ? "border-brand bg-brand-soft text-ink" : "border-line text-muted hover:border-ink"}`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 grid gap-2 text-sm font-semibold">
        Tu opinión
        <textarea
          required
          minLength={10}
          maxLength={2000}
          rows={6}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="rounded-xl border border-line px-4 py-3 font-normal leading-6 outline-none focus:border-ink focus:ring-4 focus:ring-brand/15"
          placeholder="Escribí sobre tu experiencia."
        />
        <span className="text-xs font-normal text-muted">{comment.length}/2000 caracteres</span>
      </label>

      <label aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        Sitio web
        <input tabIndex={-1} autoComplete="off" name="website" />
      </label>
      {error ? <p role="alert" className="mt-4 text-sm font-semibold text-rose-700">{error}</p> : null}
      <button
        type="submit"
        disabled={busy || rating === 0 || comment.trim().length < 10}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
      >
        {busy ? "Enviando…" : "Enviar opinión"}
      </button>
    </form>
  );
}
