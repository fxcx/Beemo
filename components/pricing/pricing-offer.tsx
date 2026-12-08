import { ArrowRight, Check } from "@/components/genericos/icons";
import { pricingContent } from "@/lib/content";
import { WhatsAppCta } from "@/components/pricing/whatsapp-cta";

export function PricingHero() {
  const { hero } = pricingContent;

  return (
    <section
      id="inicio"
      className="scroll-mt-24 border-b border-line bg-white px-5 py-12 sm:px-8 sm:py-24 lg:px-10 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-8 sm:gap-12 lg:grid-cols-[1.15fr_.85fr]">
        <div>
          <h1 className="max-w-4xl font-display text-[clamp(2.8rem,6.8vw,5.7rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
            {hero.description}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <WhatsAppCta
              message={pricingContent.offer.contactMessage}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              {hero.primaryCta} <ArrowRight size={17} />
            </WhatsAppCta>
            <a
              href="#proceso"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            >
              {hero.secondaryCta}
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-ink p-6 text-white sm:p-9">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">
              {hero.summaryTitle}
            </h2>
            <ol className="mt-6 divide-y divide-white/15 border-t border-white/15">
              {hero.summaryItems.map((item, index) => (
                <li
                  key={item.title}
                  className="flex items-start gap-4 py-4 text-sm leading-6 text-white/80 sm:text-base"
                >
                  <span className="mt-0.5 font-semibold tabular-nums text-brand">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-white/70">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
        </div>
      </div>
    </section>
  );
}

export function PrimaryOffer() {
  const { offer } = pricingContent;

  return (
    <section
      id="paquetes"
      className="scroll-mt-24 bg-surface px-5 py-20 sm:px-8 sm:py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
            Una solución que conecta búsqueda y contacto.
          </h2>
          <p className="mt-5 text-base leading-7 text-muted sm:text-lg">
            Los anuncios acercan tu propuesta a búsquedas relevantes; la página
            presenta tus servicios y facilita iniciar una conversación.
          </p>
        </div>

        <article className="mt-10 overflow-hidden rounded-2xl border border-line bg-white">
          <div className="grid lg:grid-cols-[0.75fr_1.25fr]">
            <div className="flex flex-col items-start bg-ink p-7 text-white sm:p-10">
              <h3 className="text-lg font-semibold">{offer.title}</h3>
              <p
                className="mt-8 flex items-baseline gap-2 font-display font-semibold leading-none tracking-[-0.035em]"
                aria-label={`${offer.price.currency} ${offer.price.amount} por mes`}
              >
                <span className="text-base font-semibold tracking-normal text-brand sm:text-lg">
                  {offer.price.currency}
                </span>
                <span className="text-5xl tabular-nums sm:text-6xl">
                  {offer.price.amount}
                </span>
                <span className="text-base font-medium tracking-normal text-white/75 sm:text-lg">
                  {offer.price.period}
                </span>
              </p>
              <p className="mt-3 text-sm font-semibold text-brand">
                {offer.price.taxNote}
              </p>
              <p className="mt-5 max-w-sm text-sm leading-6 text-white/75">
                {offer.price.clarification}
              </p>
              <WhatsAppCta
                message={offer.contactMessage}
                className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:w-auto"
              >
                {offer.cta} <ArrowRight size={17} />
              </WhatsAppCta>
            </div>

            <div className="p-7 sm:p-10">
              <h3 className="text-xl font-semibold tracking-[-0.02em]">
                {offer.includedTitle}
              </h3>
              <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {offer.included.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-6 text-ink-soft"
                  >
                    <Check
                      size={18}
                      className="mt-0.5 shrink-0 text-brand-deep"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid gap-8 border-t border-line bg-brand-soft/60 p-7 sm:p-10 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
            <div>
              <h3 className="text-lg font-semibold">{offer.scopeTitle}</h3>
              <p className="mt-3 text-sm leading-6 text-muted">
                {offer.scopeNote}
              </p>
            </div>
            <div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {offer.scopeItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm font-medium leading-6 text-ink"
                  >
                    <Check
                      size={17}
                      className="mt-0.5 shrink-0 text-brand-deep"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
