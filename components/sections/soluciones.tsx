export function Soluciones() {
  return (
    <section id="soluciones" className="bg-surface px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">Algunos ejemplos…</p>
          <h2 className="mt-4 font-display text-[clamp(2.3rem,5vw,4.4rem)] font-semibold leading-[1.05] tracking-[-0.05em]">
            ¿Qué podemos hacer por tu negocio?
          </h2>
        </div>

        <div className="mt-16 space-y-4">
          <SolucionItem
            icon="📢"
            titulo="Publicidad digital — branding y performance"
            descripcion="Leads, ventas y crecimiento medible."
          />
          <SolucionItem
            icon="💻"
            titulo="Diseño y desarrollo web"
            descripcion="Sitios y experiencias que convierten."
          />
          <SolucionItem
            icon="⚙️"
            titulo="Automatizaciones, integraciones e IA"
            descripcion="Menos fricción, más eficiencia."
          />
          <SolucionItem
            icon="🎯"
            titulo="Estrategia y consultoría digital"
            descripcion="Visión integral, foco en ejecución."
          />
          <SolucionItem
            icon="📊"
            titulo="Analytics — data, tracking y medición"
            descripcion="Decisiones basadas en datos reales."
          />
          <SolucionItem
            icon="📻"
            titulo="Medios tradicionales"
            descripcion="Voz publicitaria, TV, radio y más con Inteligencia de performance."
          />
        </div>
      </div>
    </section>
  );
}

function SolucionItem({ icon, titulo, descripcion }: { icon: string; titulo: string; descripcion: string }) {
  return (
    <article className="flex items-center gap-4 rounded-xl border border-line bg-white p-5 hover:border-brand transition-colors">
      <span className="size-9 flex items-center justify-center rounded-full bg-brand text-ink text-lg">{icon}</span>
      <div>
        <h3 className="font-semibold text-ink tracking-tight">{titulo}</h3>
        <p className="mt-0.5 text-sm text-muted">{descripcion}</p>
      </div>
    </article>
  );
}
