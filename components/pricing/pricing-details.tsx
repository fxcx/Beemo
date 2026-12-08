import { pricingContent } from "@/lib/content";
import { WhatsAppCta } from "@/components/pricing/whatsapp-cta";

export function PriceTransparency() {
  const { transparency } = pricingContent;

  return (
    <section
      id="transparencia"
      className="scroll-mt-24 bg-surface px-5 py-20 sm:px-8 sm:py-28 lg:px-10"
    >
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
            {transparency.title}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
            {transparency.description}
          </p>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {transparency.costs.map((cost) => (
            <article key={cost.title} className="py-6 sm:py-7">
              <h3 className="text-lg font-semibold">{cost.title}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-muted">
                {cost.description}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-7xl border-t border-line pt-10">
        <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
          {transparency.ownershipTitle}
        </h3>
        <div className="mt-7 grid gap-8 sm:grid-cols-2">
          {transparency.ownership.map((item) => (
            <article key={item.title}>
              <h4 className="text-base font-semibold">{item.title}</h4>
              <p className="mt-2 max-w-xl text-sm leading-7 text-muted">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingFaq() {
  const { faq } = pricingContent;

  return (
    <section
      id="preguntas-frecuentes"
      className="scroll-mt-24 bg-white px-5 py-20 sm:px-8 sm:py-28 lg:px-10"
    >
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
            {faq.title}
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-muted">
            Si tu consulta no aparece acá, escribinos y conversamos sobre tu
            caso.
          </p>
        </div>

        <div className="divide-y divide-line border-y border-line">
          {faq.items.map((item) => (
            <details key={item.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-semibold leading-6 marker:content-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl font-normal text-brand-deep transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="max-w-2xl pr-8 pt-4 text-sm leading-7 text-muted">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingFinalCta() {
  const { finalCta } = pricingContent;

  return (
    <section
      id="hablar"
      className="scroll-mt-24 bg-brand px-5 py-20 sm:px-8 sm:py-24 lg:px-10"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-5xl">
            {finalCta.title}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-ink/80 sm:text-lg">
            {finalCta.description}
          </p>
        </div>
        <WhatsAppCta
          message={finalCta.contactMessage}
          className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {finalCta.cta}
        </WhatsAppCta>
      </div>
    </section>
  );
}
