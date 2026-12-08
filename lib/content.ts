import siteContent from "@/data/site-content.json";

export type IconName =
  | "strategy"
  | "research"
  | "mobile"
  | "code"
  | "support"
  | "web"
  | "ai"
  | "globe2"
  | "megaphone"
  | "rocket";

export type ServiceCategoryId = "software" | "digital-growth";

export type Service = {
  id: string;
  slug?: string;
  demoVideoUrl?: string;
  quoteProjectType?: string;
  category: ServiceCategoryId;
  tag: string;
  title: string;
  short: string;
  description: string;
  bullets: string[];
  icon: IconName;
  featured?: boolean;
  visible?: boolean;
  includeInQuote?: boolean;
  showInCategory?: boolean;
  detailIntro?: string;
  detailBullets?: string[];
  note?: string;
  partnerNote?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export type ServiceCategory = {
  id: ServiceCategoryId;
  title: string;
  description: string;
  intro?: string;
  services: Service[];
};

const iconNames: IconName[] = ["strategy", "research", "mobile", "code", "support", "web", "ai", "globe2", "megaphone", "rocket"];

function asIconName(value: string): IconName {
  if (!iconNames.includes(value as IconName)) {
    throw new Error(`Icono de servicio desconocido en data/site-content.json: ${value}`);
  }
  return value as IconName;
}

export const serviceCategories: ServiceCategory[] = siteContent.serviceCategories.map((category) => ({
  ...category,
  id: category.id as ServiceCategoryId,
  services: category.services.map((service) => ({
    ...service,
    category: category.id as ServiceCategoryId,
    icon: asIconName(service.icon),
  })),
}));

export const services = serviceCategories.flatMap((category) => category.services).filter((service) => service.visible !== false);
export const getServiceBySlug = (slug: string) => services.find((service) => service.slug === slug);
export const getQuoteProjectType = (service: Service) => service.quoteProjectType ?? service.title;

export const clients: string[] = siteContent.clients;
export const aboutTabs = siteContent.aboutTabs;
export const processSteps = siteContent.processSteps;
const projectTypeOptions = [
  ...services.filter((service) => service.includeInQuote !== false).map((service) => ({
    label: getQuoteProjectType(service),
    sub: service.short,
  })),
  ...siteContent.quoteProjectTypes,
];
export const quoteProjectTypes = Array.from(
  new Map(projectTypeOptions.map((option) => [option.label, option])).values(),
);
export const quoteDeadlines = siteContent.quoteDeadlines;
export const heroContent = siteContent.hero;
export const companyContent = siteContent.company;
export const contactContent = siteContent.contact;
export const chatContent = siteContent.chat;
export const mainNavigation = siteContent.contact.mainNavigation;
export const quoteContent = siteContent.quote;

export const pricingContent = {
  hero: {
    title: "Del primer clic al contacto con tu negocio.",
    description:
      "Beemo conecta campañas de búsqueda en Google Ads con una página web que presenta lo que ofrecés y facilita iniciar una consulta. Definimos el alcance y las mediciones según tu negocio.",
    primaryCta: "Conversemos sobre tu negocio",
    secondaryCta: "Ver cómo trabajamos",
    summaryTitle: "Una misma estrategia, tres momentos.",
    summaryItems: [
      {
        title: "Búsqueda",
        description: "Campañas en Google Ads dentro del área de trabajo acordada.",
      },
      {
        title: "Propuesta",
        description: "Una página que ordena tus servicios y explica qué ofrecés.",
      },
      {
        title: "Contacto",
        description: "Formas claras de seguir: formulario, llamada o WhatsApp cuando corresponda.",
      },
    ],
  },
  offer: {
    title: "Web + Google Ads",
    price: {
      amount: 190,
      currency: "USD",
      period: "/ mes",
      taxNote: "IVA no incluido",
      clarification:
        "Este importe corresponde al servicio de Beemo. La inversión publicitaria se paga por separado a Google.",
    },
    includedTitle: "El trabajo contempla",
    included: [
      "Desarrollo inicial de una página web para presentar tus servicios y facilitar consultas",
      "Diseño responsive para móviles, tablets y escritorio",
      "Hosting y mantenimiento técnico",
      "Mantenimiento correctivo del código",
      "Código fuente y repositorio pertenecientes al cliente",
      "Configuración y administración de Google Ads",
      "Creación y optimización de campañas publicitarias",
      "Configuración del seguimiento de conversiones",
      "Seguimiento de formularios, llamadas y contactos por WhatsApp cuando corresponda",
      "Optimización periódica de campañas",
      "Informe mensual de rendimiento",
    ],
    scopeTitle: "Alcance de referencia",
    scopeItems: [
      "Una página de captación",
      "Campañas de búsqueda",
      "Una zona geográfica",
      "Pequeñas modificaciones de mantenimiento",
    ],
    scopeNote:
      "Tomamos como referencia una página de captación, campañas de búsqueda en una zona y modificaciones pequeñas. Acordamos el alcance final antes de empezar; nuevos desarrollos o rediseños se cotizan aparte.",
    cta: "Consultar por este servicio",
    contactMessage: "Hola, quiero conversar sobre Web + Google Ads para mi negocio.",
  },
  process: {
    title: "Primero entendemos el punto de partida.",
    description:
      "Definimos cómo conectar las búsquedas, la información de tu negocio y las formas de contacto.",
    steps: [
      {
        number: "01",
        title: "Entendemos tu negocio.",
        description: "Revisamos qué ofrecés, dónde trabajás y cómo llegan hoy las consultas.",
      },
      {
        number: "02",
        title: "Organizamos tu presencia web.",
        description: "Preparamos una página responsive que presenta tus servicios y facilita el siguiente paso.",
      },
      {
        number: "03",
        title: "Configuramos las campañas.",
        description: "Definimos campañas de búsqueda y el seguimiento de conversiones acordado.",
      },
      {
        number: "04",
        title: "Revisamos lo que sucede.",
        description: "Analizamos las acciones medidas, ajustamos las campañas y compartimos un informe mensual.",
      },
    ],
  },
  additionalServices: {
    title: "Otras formas de resolver necesidades concretas.",
    description:
      "También creamos herramientas digitales para procesos que necesitan una solución propia.",
    services: [
      {
        id: "sistemas",
        title: "Software diseñado para tu negocio.",
        description:
          "Diseñamos sistemas a medida para ordenar tareas, automatizar operaciones y acompañar los procesos de cada empresa.",
        featuresTitle: "Posibles soluciones",
        features: [
          "Sistemas de gestión",
          "Paneles administrativos",
          "Plataformas de reservas",
          "Sistemas de clientes y ventas",
          "Automatización de procesos",
          "Aplicaciones web personalizadas",
          "Integraciones con servicios externos",
        ],
        proposal: "Propuesta según el alcance del proyecto.",
        cta: "Consultar mi proyecto",
        contactMessage: "Quiero desarrollar un sistema.",
      },
      {
        id: "ia",
        title: "Automatizá la atención de tu negocio con IA.",
        description:
          "Creamos agentes conversacionales para responder consultas frecuentes y automatizar partes de la atención, con funciones e integraciones definidas para cada proyecto.",
        featuresTitle: "Posibles funcionalidades, según el proyecto",
        features: [
          "Atención automatizada",
          "Respuestas a preguntas frecuentes",
          "Captación de potenciales clientes",
          "Integración con canales de comunicación",
          "Consulta de información empresarial",
          "Derivación a operadores humanos",
          "Integraciones personalizadas",
        ],
        proposal: "Propuesta según el alcance del proyecto.",
        cta: "Quiero implementar IA",
        contactMessage: "Quiero implementar un agente de IA.",
      },
    ],
  },
  transparency: {
    title: "Cada parte del trabajo, explicada con claridad.",
    description:
      "Antes de empezar, acordamos qué hace Beemo y qué gastos gestiona directamente el cliente:",
    costs: [
      {
        title: "Dominio",
        description:
          "Se paga por separado, se registra a nombre del cliente y el cliente gestiona su renovación.",
      },
      {
        title: "Inversión publicitaria",
        description:
          "El cliente paga el presupuesto directamente a Google. No forma parte de los honorarios de Beemo y el cliente conserva el control de su inversión.",
      },
      {
        title: "Servicios externos",
        description:
          "Las herramientas o integraciones de terceros que requieran pagos adicionales se cotizan por separado.",
      },
    ],
    ownershipTitle: "Tu proyecto sigue siendo tuyo.",
    ownership: [
      {
        title: "Código fuente",
        description: "El código fuente y el repositorio pertenecen al cliente.",
      },
      {
        title: "Trabajos adicionales",
        description:
          "Desarrollos adicionales, rediseños completos, múltiples sitios o campañas de mayor complejidad requieren un presupuesto aparte.",
      },
    ],
  },
  faq: {
    title: "Hablemos claro desde el principio.",
    items: [
      {
        question: "¿El presupuesto de Google Ads está incluido?",
        answer:
          "No. La inversión en anuncios se paga directamente a Google y no forma parte del servicio de Beemo.",
      },
      {
        question: "¿Cómo se define cuánto invertir en anuncios?",
        answer:
          "Lo conversamos según tus objetivos, el rubro y la zona de trabajo. Vos definís el monto y lo abonás directamente a Google.",
      },
      {
        question: "¿Tengo que pagar el dominio?",
        answer:
          "Sí. El dominio se paga por separado, se registra a nombre del cliente y su renovación también queda a cargo del cliente.",
      },
      {
        question: "¿La página web es mía?",
        answer:
          "Sí. El código fuente y el repositorio pertenecen al cliente. El servicio incluye hosting y mantenimiento técnico según el alcance acordado.",
      },
      {
        question: "¿Quién administra Google Ads?",
        answer:
          "Beemo configura y optimiza las campañas incluidas en el alcance acordado. La inversión publicitaria queda bajo el control del cliente y se paga directamente a Google.",
      },
      {
        question: "¿Qué sucede si quiero modificar mi página?",
        answer:
          "El servicio contempla mantenimiento correctivo del código y pequeñas modificaciones. Cambios de mayor alcance, nuevas funcionalidades o un rediseño completo se cotizan aparte.",
      },
      {
        question: "¿Puedo contratar solamente desarrollo web?",
        answer:
          "La propuesta publicada combina desarrollo web y gestión de Google Ads. Si necesitás solo una página web, escribinos para conversar sobre el alcance y solicitar un presupuesto.",
      },
      {
        question: "¿Puedo contratar sistemas personalizados?",
        answer:
          "Sí. Desarrollamos sistemas a medida y preparamos un presupuesto según los procesos, funcionalidades y alcance de cada proyecto.",
      },
      {
        question: "¿Puedo incorporar un agente de IA?",
        answer:
          "Podemos evaluar un agente conversacional según las necesidades de tu negocio. Las funcionalidades, integraciones y costos se definen en una propuesta personalizada.",
      },
      {
        question: "¿Cómo comienzo a trabajar con Beemo?",
        answer:
          "Escribinos qué ofrecés, en qué zona trabajás y qué querés resolver. Con esa información podemos conversar sobre el alcance adecuado.",
      },
    ],
  },
  finalCta: {
    title: "Empecemos por entender qué necesita tu negocio.",
    description:
      "Contanos qué ofrecés, en qué zona trabajás y qué querés resolver. A partir de ahí, conversamos sobre una propuesta digital para tu proyecto.",
    cta: "Contarles sobre mi negocio",
    contactMessage: "Hola, quiero conversar con Beemo sobre una solución digital para mi negocio.",
  },
} as const;