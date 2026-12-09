"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "@/components/genericos/icons";
import type { ReputationReview } from "@/lib/reputation/types";

type Props = {
  reviews: ReputationReview[];
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

export function ReviewsCarousel({ reviews }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const count = reviews.length;
  const currentIndex = count ? activeIndex % count : 0;

  function step(delta: number) {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + delta + count) % count);
  }

  const visibleReviews = count === 0
    ? []
    : count === 1
      ? [{ review: reviews[0], secondary: false }]
      : [
          { review: reviews[currentIndex], secondary: false },
          { review: reviews[(currentIndex + 1) % count], secondary: true },
        ];

  return (
    <section id="opiniones" aria-labelledby="opiniones-heading" className="border-t border-line bg-surface px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">/ Opiniones</p>
            <h2 id="opiniones-heading" className="mt-4 font-display text-[clamp(2.1rem,4.6vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.05em]">
              Experiencias reales, <span className="text-muted">contadas por nuestros clientes</span>
            </h2>
          </div>

          {count > 1 ? (
            <div className="flex items-center gap-2" aria-label="Controles del carrusel">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Reseña anterior"
                className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-ink"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Siguiente reseña"
                className="grid size-11 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-ink"
              >
                <ArrowRight size={18} />
              </button>
            </div>
          ) : null}
        </div>

        {count === 0 ? (
          <div role="status" className="mt-12 rounded-3xl border border-line bg-white p-8 text-center shadow-card sm:p-10">
            <p className="font-display text-xl font-semibold tracking-[-0.02em]">Todavía no hay reseñas para mostrar</p>
            <p className="mt-2 text-sm leading-6 text-muted">Cuando se publiquen nuevas opiniones aprobadas, van a aparecer acá.</p>
          </div>
        ) : (
          <div aria-roledescription="carousel" aria-label="Opiniones aprobadas" className="mt-12">
            <div className={`grid gap-4 ${count > 1 ? "md:grid-cols-2" : ""}`}>
              {visibleReviews.map(({ review, secondary }) => (
                <article
                  key={review.id}
                  className={`flex h-full flex-col justify-between rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8 ${secondary ? "hidden md:flex" : ""}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <p aria-label={`${review.rating} de 5 estrellas`} className="text-lg tracking-wide text-brand-deep">
                        {"★".repeat(review.rating)}
                        <span className="text-line">{"★".repeat(5 - review.rating)}</span>
                      </p>
                      <span className="rounded-full bg-surface px-3 py-1 text-xs font-semibold text-muted">
                        {review.rating}.0 / 5
                      </span>
                    </div>
                    <p className="mt-5 whitespace-pre-wrap text-base leading-7 text-ink-soft sm:text-lg">
                      “{review.comment}”
                    </p>
                  </div>
                  <time dateTime={review.submitted_at} className="mt-6 block text-xs font-semibold text-muted">
                    {dateFormatter.format(new Date(review.submitted_at))}
                  </time>
                </article>
              ))}
            </div>

            {count > 1 ? (
              <div className="mt-6 flex items-center justify-center gap-2">
                {reviews.map((review, index) => {
                  const active = index === currentIndex;
                  return (
                    <button
                      key={review.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Ir a la reseña ${index + 1}`}
                      aria-current={active ? "true" : undefined}
                      className={`h-2.5 rounded-full transition-all ${active ? "w-7 bg-ink" : "w-2.5 bg-line hover:bg-muted"}`}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
