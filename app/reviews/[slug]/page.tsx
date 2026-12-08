import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { randomUUID } from "node:crypto";
import { ReviewForm } from "@/components/reputation/review-form";
import { getPublicReviewPage } from "@/lib/reputation/public-api";
import { isPlatformApiConfigured } from "@/lib/reputation/platform-api";
import type { PublicReviewPageData } from "@/lib/reputation/public-api";
import type { ReputationReview } from "@/lib/reputation/types";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isPlatformApiConfigured()) return { title: "Opiniones | Beemo", robots: { index: false, follow: false } };
  try {
    const data = await getPublicReviewPage(slug);
    if (!data) return {};
    return {
      title: `Opiniones de ${data.business.name}`,
      description: data.business.description || `Compartí tu experiencia con ${data.business.name}.`,
      robots: { index: false, follow: false },
    };
  } catch (error) {
    console.error("Could not load review page metadata.", error);
    return { title: "Opiniones", robots: { index: false, follow: false } };
  }
}

export default async function PublicReviewsPage({ params }: Props) {
  const { slug } = await params;
  if (!isPlatformApiConfigured()) return <ServiceUnavailable />;

  let pageData: PublicReviewPageData | null;
  try {
    pageData = await getPublicReviewPage(slug);
  } catch (error) {
    console.error("Could not load public review page.", error);
    return <ServiceUnavailable />;
  }
  if (!pageData) notFound();
  const { business, reviews } = pageData;

  return (
    <main className="min-h-screen bg-surface px-5 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="text-sm font-semibold text-muted hover:text-ink">Beemo</Link>
        <section className="mt-7 rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-9">
          {business.logo_url ? (
            <Image unoptimized width={64} height={64} src={business.logo_url} alt={`Logo de ${business.name}`} className="mb-6 size-16 rounded-xl border border-line object-contain p-2" />
          ) : null}
          <h1 className="font-display text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{business.name}</h1>
          {business.description ? <p className="mt-4 max-w-2xl leading-7 text-muted">{business.description}</p> : null}
          <div className="mt-8">
            <ReviewForm slug={slug} dedupeToken={randomUUID()} googleReviewUrl={business.google_review_url} />
          </div>
        </section>

        {business.show_approved_reviews ? <ApprovedReviews reviews={reviews} /> : null}
      </div>
    </main>
  );
}

function ApprovedReviews({ reviews }: { reviews: ReputationReview[] }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-semibold">Opiniones compartidas</h2>
      {reviews.length ? (
        <ul className="mt-5 grid gap-3">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-line bg-white p-5">
              <p aria-label={`${review.rating} de 5 estrellas`} className="text-lg tracking-wide text-ink">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</p>
              <p className="mt-2 whitespace-pre-wrap leading-7 text-ink-soft">{review.comment}</p>
              <time dateTime={review.submitted_at} className="mt-3 block text-xs text-muted">
                {new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(review.submitted_at))}
              </time>
            </li>
          ))}
        </ul>
      ) : <p className="mt-3 text-sm text-muted">Todavía no hay opiniones publicadas.</p>}
    </section>
  );
}

function ServiceUnavailable() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface px-5">
      <div role="status" className="max-w-lg rounded-2xl border border-line bg-white p-7 text-center shadow-card">
        <h1 className="font-display text-2xl font-semibold">Esta página no está disponible por el momento</h1>
        <p className="mt-3 text-sm leading-6 text-muted">Probá nuevamente más tarde o contactá al negocio directamente.</p>
      </div>
    </main>
  );
}
