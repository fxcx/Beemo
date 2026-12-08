import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { ReputationDashboard } from "@/components/reputation/dashboard";
import { getDashboardData } from "@/lib/reputation/data";
import { isPostgrestConfigured, ReputationConfigurationError } from "@/lib/reputation/postgrest";

export const dynamic = "force-dynamic";

export default async function ReputationPage() {
  const configured = isPostgrestConfigured() && Boolean(process.env.AUTH_SECRET);
  if (!configured) {
    return <SetupRequired />;
  }

  const session = await auth();
  if (!session?.user?.id) redirect("/reputacion/login");

  const data = await getDashboardData(session.user.id).catch((error: unknown) => {
    if (!(error instanceof ReputationConfigurationError)) console.error("Could not load reputation dashboard page.", error);
    return null;
  });
  if (!data) return <DataUnavailable />;

  return <ReputationDashboard initialData={data} userName={session.user.name ?? session.user.email ?? "Usuario"} />;
}

function SetupRequired() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5">
      <div role="status" className="max-w-xl rounded-2xl border border-line bg-white p-7 shadow-card">
        <h1 className="font-display text-2xl font-semibold">Reputación Online todavía no está configurado</h1>
        <p className="mt-3 leading-7 text-muted">Faltan las variables privadas de Auth.js o PostgREST. Configuralas en el servidor para habilitar el panel.</p>
        <Link href="/" className="mt-5 inline-flex font-semibold text-brand-deep hover:underline">Volver a Beemo</Link>
      </div>
    </main>
  );
}

function DataUnavailable() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5">
      <div role="alert" className="max-w-xl rounded-2xl border border-line bg-white p-7 shadow-card">
        <h1 className="font-display text-2xl font-semibold">No pudimos cargar tus opiniones</h1>
        <p className="mt-3 leading-7 text-muted">Revisá la conexión con PostgREST o intentá nuevamente más tarde.</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <form action={async () => {
            "use server";
            redirect("/reputacion");
          }}>
            <button type="submit" className="min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-black">Reintentar</button>
          </form>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold text-brand-deep hover:border-ink">Volver a Beemo</Link>
          <form action={async () => {
            "use server";
            await signOut({ redirectTo: "/reputacion/login" });
          }}>
            <button type="submit" className="min-h-11 rounded-full px-4 text-sm font-semibold text-muted hover:bg-surface">Cerrar sesión</button>
          </form>
        </div>
      </div>
    </main>
  );
}
