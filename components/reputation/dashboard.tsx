"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchPlatformApi, platformApiJson } from "@/lib/reputation/platform-api";
import type { DashboardData, ModerationStatus, ReputationBusiness, ReputationReview } from "@/lib/reputation/types";

type Props = { initialData?: DashboardData; userName?: string };
type ViewFilter = "ALL" | ModerationStatus;
type SessionResponse = { user: { name: string | null; email: string } };
type ApiErrorResponse = { error?: string };

class AuthenticationRequiredError extends Error {}

const statusNames: Record<ModerationStatus, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};

export function ReputationDashboard({ initialData, userName: initialUserName = "Usuario" }: Props) {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(initialData ?? null);
  const [userName, setUserName] = useState(initialUserName);
  const [loading, setLoading] = useState(!initialData);
  const [pageError, setPageError] = useState("");
  const [filter, setFilter] = useState<ViewFilter>("ALL");
  const [selectedBusinessId, setSelectedBusinessId] = useState(initialData?.businesses[0]?.id ?? "");
  const [error, setError] = useState("");
  const [busyReviewId, setBusyReviewId] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (initialData) return;
    let active = true;
    void loadReputationDashboard()
      .then((result) => {
        if (!active) return;
        setData(result.data);
        setUserName(result.userName);
        setSelectedBusinessId(result.data.businesses[0]?.id ?? "");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (cause instanceof AuthenticationRequiredError) {
          router.replace("/reputacion/login");
          return;
        }
        console.error("Could not load reputation dashboard.", cause);
        setPageError("No pudimos cargar tus opiniones. Intentá nuevamente más tarde.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialData, router]);

  const filteredReviews = useMemo(
    () => filter === "ALL" ? (data?.reviews ?? []) : (data?.reviews ?? []).filter((review) => review.moderation_status === filter),
    [data?.reviews, filter],
  );
  const selectedBusiness = data?.businesses.find((business) => business.id === selectedBusinessId);

  async function reload() {
    if (initialData) {
      const response = await fetch("/api/reputation", { cache: "no-store" });
      const result = await response.json() as DashboardData | ApiErrorResponse;
      if (!response.ok || !("businesses" in result)) {
        throw new Error(apiErrorMessage(result, "No pudimos actualizar el panel."));
      }
      setData(result);
      if (!result.businesses.some((business) => business.id === selectedBusinessId)) {
        setSelectedBusinessId(result.businesses[0]?.id ?? "");
      }
      return;
    }

    const result = await loadReputationDashboard();
    setData(result.data);
    setUserName(result.userName);
    if (!result.data.businesses.some((business) => business.id === selectedBusinessId)) {
      setSelectedBusinessId(result.data.businesses[0]?.id ?? "");
    }
  }

  function showActionError(cause: unknown, fallback: string) {
    if (cause instanceof AuthenticationRequiredError) {
      router.replace("/reputacion/login");
      return;
    }
    setError(cause instanceof Error ? cause.message : fallback);
  }

  async function moderate(reviewId: string, moderationStatus: "APPROVED" | "REJECTED") {
    setBusyReviewId(reviewId);
    setError("");
    try {
      const path = initialData
        ? `/api/reputation/reviews/${encodeURIComponent(reviewId)}`
        : `/v1/reputation/reviews/${encodeURIComponent(reviewId)}`;
      const request = initialData ? fetch : fetchPlatformApi;
      const response = await request(path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moderationStatus }),
      });
      if (!response.ok) {
        const result = await platformApiJson<ApiErrorResponse>(response);
        if (response.status === 401) throw new AuthenticationRequiredError();
        throw new Error(result.error ?? "No pudimos actualizar la opinión.");
      }
      await reload();
    } catch (cause) {
      showActionError(cause, "No pudimos actualizar la opinión.");
    } finally {
      setBusyReviewId("");
    }
  }

  async function removeReview(reviewId: string) {
    if (!window.confirm("¿Eliminar esta opinión? Esta acción no se puede deshacer.")) return;
    setBusyReviewId(reviewId);
    setError("");
    try {
      const path = initialData
        ? `/api/reputation/reviews/${encodeURIComponent(reviewId)}`
        : `/v1/reputation/reviews/${encodeURIComponent(reviewId)}`;
      const request = initialData ? fetch : fetchPlatformApi;
      const response = await request(path, { method: "DELETE" });
      if (!response.ok) {
        const result = await platformApiJson<ApiErrorResponse>(response);
        if (response.status === 401) throw new AuthenticationRequiredError();
        throw new Error(result.error ?? "No pudimos eliminar la opinión.");
      }
      await reload();
    } catch (cause) {
      showActionError(cause, "No pudimos eliminar la opinión.");
    } finally {
      setBusyReviewId("");
    }
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedBusiness) return;
    setSavingSettings(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const checkbox = (name: string) => form.get(name) === "on";
    try {
      const path = initialData
        ? `/api/reputation/businesses/${encodeURIComponent(selectedBusiness.id)}`
        : `/v1/reputation/businesses/${encodeURIComponent(selectedBusiness.id)}`;
      const request = initialData ? fetch : fetchPlatformApi;
      const response = await request(path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          slug: form.get("slug"),
          description: form.get("description"),
          logoUrl: String(form.get("logoUrl") ?? "").trim() || null,
          googleReviewUrl: String(form.get("googleReviewUrl") ?? "").trim() || null,
          publicEnabled: checkbox("publicEnabled"),
          showApprovedReviews: checkbox("showApprovedReviews"),
        }),
      });
      if (!response.ok) {
        const result = await platformApiJson<ApiErrorResponse>(response);
        if (response.status === 401) throw new AuthenticationRequiredError();
        throw new Error(result.error ?? "No pudimos guardar la configuración.");
      }
      await reload();
    } catch (cause) {
      showActionError(cause, "No pudimos guardar la configuración.");
    } finally {
      setSavingSettings(false);
    }
  }

  if (loading) {
    return <DashboardState title="Cargando opiniones" message="Estamos preparando tu panel de Reputación Online." />;
  }
  if (pageError || !data) {
    return (
      <DashboardState
        title="No pudimos cargar tus opiniones"
        message={pageError || "El servicio de Reputación Online no está disponible."}
        action={<button type="button" onClick={() => window.location.reload()} className="mt-5 font-semibold text-brand-deep hover:underline">Reintentar</button>}
        alert
      />
    );
  }

  return (
    <main className="min-h-screen bg-surface px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="text-sm font-semibold text-muted hover:text-ink">Beemo</Link>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Reputación Online</h1>
            <p className="mt-2 text-sm text-muted">Opiniones y configuración de tus negocios.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted">{userName}</span>
            <button type="button" onClick={async () => {
              try {
                if (initialData) {
                  await signOut({ redirectTo: "/" });
                  return;
                }
                const response = await fetchPlatformApi("/v1/auth/logout", { method: "POST" });
                if (!response.ok) throw new Error("No pudimos cerrar la sesión.");
                router.replace("/");
              } catch (cause) {
                showActionError(cause, "No pudimos cerrar la sesión.");
              }
            }} className="min-h-10 rounded-full border border-line bg-white px-4 text-sm font-semibold hover:border-ink">Cerrar sesión</button>
          </div>
        </header>

        {error ? <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">{error}</p> : null}

        {!data.businesses.length ? (
          <section className="mt-8 rounded-2xl border border-line bg-white p-6">
            <h2 className="font-display text-xl font-semibold">No hay negocios asignados</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Pedile al administrador de Beemo que vincule tu cuenta con un negocio.</p>
          </section>
        ) : (
          <>
            <section aria-label="Resumen de opiniones" className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard label="Opiniones recibidas" value={data.summary.total.toLocaleString("es-AR")} />
              <SummaryCard label="Promedio de estrellas" value={data.summary.average === null ? "—" : data.summary.average.toLocaleString("es-AR", { maximumFractionDigits: 2 })} />
              <SummaryCard label="Pendientes" value={data.summary.pending.toLocaleString("es-AR")} />
              <SummaryCard label="Aprobadas / rechazadas" value={`${data.summary.approved} / ${data.summary.rejected}`} />
            </section>

            <section className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold">Distribución por puntuación</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-5">
                {[5, 4, 3, 2, 1].map((rating) => {
                  const count = data.summary.distribution[String(rating) as keyof typeof data.summary.distribution];
                  const percent = data.summary.total ? (count / data.summary.total) * 100 : 0;
                  return (
                    <div key={rating}>
                      <div className="flex justify-between text-sm"><span>{rating} ★</span><span className="tabular-nums text-muted">{count}</span></div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface" role="progressbar" aria-label={`${rating} estrellas`} aria-valuenow={count} aria-valuemin={0} aria-valuemax={data.summary.total}>
                        <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold">Opiniones recibidas</h2>
                  <p className="mt-1 text-sm text-muted">Se muestran las más recientes; la moderación no afecta el enlace de Google.</p>
                </div>
                <label className="grid gap-1 text-sm font-semibold">
                  Estado
                  <select value={filter} onChange={(event) => setFilter(event.target.value as ViewFilter)} className="min-h-11 rounded-xl border border-line bg-white px-3">
                    <option value="ALL">Todos</option>
                    <option value="PENDING">Pendientes</option>
                    <option value="APPROVED">Aprobadas</option>
                    <option value="REJECTED">Rechazadas</option>
                  </select>
                </label>
              </div>
              {filteredReviews.length ? (
                <ul className="mt-5 grid gap-3">
                  {filteredReviews.map((review) => (
                    <ReviewRow
                      key={review.id}
                      review={review}
                      business={data.businesses.find((item) => item.id === review.business_id)}
                      busy={busyReviewId === review.id}
                      canManage={data.businesses.find((item) => item.id === review.business_id)?.role === "BUSINESS_ADMIN"}
                      onModerate={moderate}
                      onDelete={removeReview}
                    />
                  ))}
                </ul>
              ) : (
                <p className="mt-5 rounded-2xl border border-line bg-white p-6 text-sm text-muted">No hay opiniones para este filtro.</p>
              )}
            </section>

            <section className="mt-10 rounded-2xl border border-line bg-white p-5 sm:p-7">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold">Configuración del negocio</h2>
                  <p className="mt-1 text-sm text-muted">Personalizá la página pública y el enlace voluntario a Google.</p>
                </div>
                <label className="grid gap-1 text-sm font-semibold">
                  Negocio
                  <select value={selectedBusinessId} onChange={(event) => setSelectedBusinessId(event.target.value)} className="min-h-11 rounded-xl border border-line bg-white px-3">
                    {data.businesses.map((business) => <option key={business.id} value={business.id}>{business.name}</option>)}
                  </select>
                </label>
              </div>
              {selectedBusiness ? (
                selectedBusiness.role === "BUSINESS_ADMIN" ? (
                  <BusinessSettingsForm business={selectedBusiness} busy={savingSettings} onSubmit={saveSettings} />
                ) : (
                  <p className="mt-5 rounded-xl bg-surface p-4 text-sm text-muted">Tu rol permite consultar opiniones, pero solo un administrador puede modificar la configuración.</p>
                )
              ) : null}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

async function loadReputationDashboard(): Promise<{ data: DashboardData; userName: string }> {
  const sessionResponse = await fetchPlatformApi("/v1/auth/session");
  if (sessionResponse.status === 401) throw new AuthenticationRequiredError();
  const sessionResult = await platformApiJson<SessionResponse | ApiErrorResponse>(sessionResponse);
  if (!sessionResponse.ok || !("user" in sessionResult)) {
    throw new Error(apiErrorMessage(sessionResult, "No pudimos validar tu sesión."));
  }

  const response = await fetchPlatformApi("/v1/reputation");
  if (response.status === 401) throw new AuthenticationRequiredError();
  const result = await platformApiJson<DashboardData | ApiErrorResponse>(response);
  if (!response.ok || !("businesses" in result)) {
    throw new Error(apiErrorMessage(result, "No pudimos actualizar el panel."));
  }

  return {
    data: result,
    userName: sessionResult.user.name ?? sessionResult.user.email ?? "Usuario",
  };
}

function apiErrorMessage(value: unknown, fallback: string): string {
  if (typeof value !== "object" || value === null || !("error" in value) || typeof value.error !== "string") {
    return fallback;
  }
  return value.error;
}

function DashboardState({
  title,
  message,
  action,
  alert = false,
}: {
  title: string;
  message: string;
  action?: React.ReactNode;
  alert?: boolean;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5">
      <div role={alert ? "alert" : "status"} className="max-w-xl rounded-2xl border border-line bg-white p-7 text-center shadow-card">
        <h1 className="font-display text-2xl font-semibold">{title}</h1>
        <p className="mt-3 leading-7 text-muted">{message}</p>
        {action}
      </div>
    </main>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return <article className="rounded-2xl border border-line bg-white p-5"><p className="text-sm text-muted">{label}</p><p className="mt-3 font-display text-3xl font-semibold tabular-nums">{value}</p></article>;
}

function ReviewRow({
  review,
  business,
  busy,
  canManage,
  onModerate,
  onDelete,
}: {
  review: ReputationReview;
  business?: ReputationBusiness;
  busy: boolean;
  canManage: boolean;
  onModerate: (id: string, status: "APPROVED" | "REJECTED") => void;
  onDelete: (id: string) => void;
}) {
  const formattedDate = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(review.submitted_at));
  return (
    <li className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg tracking-wide" aria-label={`${review.rating} de 5 estrellas`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
        <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold">{statusNames[review.moderation_status]}</span>
      </div>
      <p className="mt-3 whitespace-pre-wrap break-words leading-7 text-ink-soft">{review.comment}</p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span>{business?.name ?? "Negocio"}</span>
        <time dateTime={review.submitted_at}>{formattedDate}</time>
      </div>
      <details className="mt-4 border-t border-line pt-3">
        <summary className="cursor-pointer text-sm font-semibold">Ver detalle</summary>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-muted">ID</dt><dd className="break-all font-mono text-xs">{review.id}</dd></div>
          <div><dt className="text-muted">Estado</dt><dd>{statusNames[review.moderation_status]}</dd></div>
        </dl>
      </details>
      {canManage ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {review.moderation_status !== "APPROVED" ? <button disabled={busy} onClick={() => onModerate(review.id, "APPROVED")} className="min-h-10 rounded-full bg-ink px-4 text-sm font-semibold text-white disabled:opacity-50">Aprobar</button> : null}
          {review.moderation_status !== "REJECTED" ? <button disabled={busy} onClick={() => onModerate(review.id, "REJECTED")} className="min-h-10 rounded-full border border-line px-4 text-sm font-semibold disabled:opacity-50">Rechazar</button> : null}
          <button disabled={busy} onClick={() => onDelete(review.id)} className="min-h-10 rounded-full px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Eliminar</button>
        </div>
      ) : null}
    </li>
  );
}

function BusinessSettingsForm({ business, busy, onSubmit }: { business: ReputationBusiness; busy: boolean; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
      <SettingsField label="Nombre público" name="name" defaultValue={business.name} required maxLength={120} />
      <SettingsField label="URL personalizada" name="slug" defaultValue={business.slug} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={63} />
      <SettingsField label="URL del logotipo" name="logoUrl" defaultValue={business.logo_url ?? ""} type="url" />
      <SettingsField label="Enlace de opiniones de Google" name="googleReviewUrl" defaultValue={business.google_review_url ?? ""} type="url" />
      <label className="grid gap-2 text-sm font-semibold sm:col-span-2">
        Presentación breve
        <textarea name="description" rows={3} maxLength={500} defaultValue={business.description} className="rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-ink focus:ring-4 focus:ring-brand/15" />
      </label>
      <label className="flex items-center gap-3 rounded-xl bg-surface p-4 text-sm font-semibold"><input name="publicEnabled" type="checkbox" defaultChecked={business.public_enabled} className="size-4 accent-ink" />Página pública habilitada</label>
      <label className="flex items-center gap-3 rounded-xl bg-surface p-4 text-sm font-semibold"><input name="showApprovedReviews" type="checkbox" defaultChecked={business.show_approved_reviews} className="size-4 accent-ink" />Mostrar opiniones aprobadas en esta página</label>
      <button disabled={busy} className="min-h-12 rounded-full bg-ink px-6 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-50 sm:col-span-2 sm:justify-self-start">{busy ? "Guardando…" : "Guardar configuración"}</button>
    </form>
  );
}

function SettingsField({ label, ...props }: { label: string; name: string; defaultValue: string; type?: string; required?: boolean; maxLength?: number; pattern?: string }) {
  return (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      <input {...props} className="min-w-0 rounded-xl border border-line px-4 py-3 font-normal outline-none focus:border-ink focus:ring-4 focus:ring-brand/15" />
    </label>
  );
}
