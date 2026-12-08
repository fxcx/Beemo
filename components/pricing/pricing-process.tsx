import { ArrowRight, Check } from "@/components/genericos/icons";
import { pricingContent } from "@/lib/content";
import { WhatsAppCta } from "@/components/pricing/whatsapp-cta";

export function PricingProcess() {
  const { process } = pricingContent;

  return (
    <section
      id="proceso"
      className="scroll-mt-24 bg-ink px-5 py-20 text-white sm:px-8 sm:py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
            {process.title}
          </h2>
          <p className="mt-5 text-base leading-7 text-white/70 sm:text-lg">
            {process.description}
          </p>
        </div>

        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {process.steps.map((step) => (
            <li
              key={step.number}
              className="border-t border-white/20 pt-5"
            >
              <span className="text-sm font-bold tabular-nums text-brand">
                {step.number}
              </span>
              <h3 className="mt-5 text-lg font-semibold leading-6">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-white/65">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function AdditionalServices() {
  const { additionalServices } = pricingContent;
  const [systems, ai] = additionalServices.services;

  return (
    <section
      id="servicios"
      className="scroll-mt-24 bg-white px-5 py-20 sm:px-8 sm:py-28 lg:px-10"
    >
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.035em] sm:text-5xl">
            {additionalServices.title}
          </h2>
          <p className="mt-5 text-base leading-7 text-muted sm:text-lg">
            {additionalServices.description}
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {[systems, ai].map((service, index) => (
            <article
              key={service.id}
              className={`flex flex-col rounded-2xl p-7 sm:p-9 ${
                index === 0
                  ? "border border-line bg-surface"
                  : "bg-ink text-white"
              }`}
            >
              <h3 className="max-w-md text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-3xl">
                {service.title}
              </h3>
              <p
                className={`mt-4 max-w-xl text-sm leading-7 ${
                  index === 0 ? "text-muted" : "text-white/70"
                }`}
              >
                {service.description}
              </p>

              <h4
                className={`mt-8 text-sm font-semibold ${
                  index === 0 ? "text-ink" : "text-white"
                }`}
              >
                {service.featuresTitle}
              </h4>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <li
                    key={feature}
                    className={`flex items-start gap-2 text-sm leading-6 ${
                      index === 0 ? "text-ink-soft" : "text-white/75"
                    }`}
                  >
                    <Check
                      size={17}
                      className={`mt-0.5 shrink-0 ${
                        index === 0 ? "text-brand-deep" : "text-brand"
                      }`}
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <div
                className={`mt-8 border-t pt-6 ${
                  index === 0 ? "border-line" : "border-white/15"
                }`}
              >
                <p className="text-base font-semibold">{service.proposal}</p>
                <WhatsAppCta
                  message={service.contactMessage}
                  className={`mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand ${
                    index === 0
                      ? "bg-ink text-white hover:bg-black"
                      : "bg-brand text-ink hover:bg-white"
                  }`}
                >
                  {service.cta} <ArrowRight size={17} />
                </WhatsAppCta>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
