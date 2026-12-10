import { ArrowRight } from "@/components/genericos/icons";

const pasos = [
  {
    numero: "01",
    titulo: "Diagnóstico",
    subtitulo: "Diagnóstico y entendimiento",
    descripcion: "Tener claridad sobre qué está pasando y qué hay que resolver.",
    bullets: [
      "Entendemos el negocio, no solo el marketing",
      "Detectamos cuellos de botella (ventas, procesos, comunicación, tecnología)",
      "Analizamos canales, activos digitales y operación",
      "Identificamos oportunidades de mejora y crecimiento",
    ],
    cita: "Muchas veces el problema no es la pauta.",
  },
  {
    numero: "02",
    titulo: "Estrategia",
    subtitulo: "Estrategia",
    descripcion: "Definimos el rumbo y los objetivos de negocio para marketing digital.",
  },
  {
    numero: "03",
    titulo: "Implementación",
    subtitulo: "Implementación",
    descripcion: "Ejecutamos el plan con especialistas por área y roles definidos.",
  },
  {
    numero: "04",
    titulo: "Medición",
    subtitulo: "Medición",
    descripcion: "Mide y toma decisiones con datos reales, no con intuición.",
  },
  {
    numero: "05",
    titulo: "Optimización",
    subtitulo: "Optimización",
    descripcion: "Refinamos constantemente los resultados en ciclos de mejora.",
  },
  {
    numero: "06",
    titulo: "Escalamiento",
    subtitulo: "Escalamiento",
    descripcion: "Escalamos sin fricción lo que ya funciona y está validado.",
  },
];

const noHacemos = [
  "Paquetes genéricos",
  "Trabajar sin data",
  "Hablar una vez al mes con el cliente",
  "Freelancers que hacen de todo",
  "Resultados en 2 semanas",
  "Branding sin estrategia",
  "Ejecutar sin entender",
];

const siHacemos = [
  "Soluciones a medida",
  "Decisiones con métricas",
  "Comunicación constante y respuesta inmediata",
  "Especialistas por área",
  "Plazos realistas y sostenidos",
  "Diseño con objetivo",
  "Primero auditamos, después actuamos",
];

export function Process() {
  return (
    <section id="proceso" className="bg-surface px-5 py-20 text-ink sm:px-8 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">/ Cómo trabajamos</p>
          <h2 className="mt-4 font-display text-[clamp(2.3rem,5vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.055em]">Así trabajamos</h2>
          <p className="mt-6 text-base leading-7 text-muted sm:text-lg">Tocá cada paso para ver el detalle.</p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          {pasos.map((paso) => (
            <article key={paso.numero} className="rounded-3xl border border-line bg-white p-8 shadow-card hover:border-brand transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <span className="size-8 rounded-full bg-brand text-ink font-bold flex items-center justify-center text-xs">{paso.numero}</span>
                <h3 className="text-xl font-semibold tracking-[-0.03em]">{paso.titulo}</h3>
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-deep mb-3">{paso.subtitulo}</p>
              <p className="text-sm leading-7 text-muted">{paso.descripcion}</p>
              {paso.bullets && (
                <ul className="mt-6 space-y-2 text-sm leading-6 text-muted">
                  {paso.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-0.5 size-1.5 rounded-full bg-brand shrink-0" />
                      {b}
                    </li>
                  ))}
                </ul>
              )}
              {paso.cita && (
                <blockquote className="mt-6 border-l-2 border-brand pl-4 text-sm font-medium italic text-ink-soft">
                  “{paso.cita}”
                </blockquote>
              )}
            </article>
          ))}
        </div>

        <div className="mt-20 border-t border-line pt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">/ Nuestro compromiso</p>
            <h3 className="mt-4 font-display text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Lo que no hacemos y lo que sí hacemos</h3>
            <p className="mt-5 text-base leading-7 text-muted">Porque para saber qué hacemos bien, también hay que saber qué no hacemos.</p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-line bg-white p-8 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">No hacemos</p>
              <ul className="mt-5 space-y-3 text-sm leading-7 text-muted">
                {noHacemos.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 size-1.5 rounded-full bg-white/50 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-brand bg-brand text-ink p-8 shadow-card">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-deep">Sí hacemos</p>
              <ul className="mt-5 space-y-3 text-sm leading-7 text-ink-soft">
                {siHacemos.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 size-1.5 rounded-full bg-ink shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-20 rounded-3xl border border-line bg-white p-10 sm:p-14 shadow-card">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">/ Siguiente paso</p>
            <h3 className="mt-4 font-display text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Escalá tu negocio al siguiente nivel</h3>
            <p className="mt-5 text-base leading-7 text-muted">Auditoría gratuita de tu ecosistema digital. Oportunidades de crecimiento basadas en datos reales.</p>
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href="#presupuesto" className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black">Hablar con un estratega <ArrowRight size={17} /></a>
            <p className="text-xs text-muted">Sin spam. Sin compromisos. Una charla, y ya sabés si somos lo que necesitás.</p>
          </div>
        </div>
      </div>
    </section>
  );
}