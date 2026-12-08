import type { Metadata } from "next";
import { PricingPage } from "@/components/pricing/pricing-page";
import { configuracion } from "@/utils/configuracion";

const title = "Desarrollo web y Google Ads para tu negocio";
const description =
  "Conectamos campañas de búsqueda, desarrollo web y medición de consultas. Conocé las soluciones digitales de Beemo para tu negocio.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/precios",
  },
  openGraph: {
    type: "website",
    locale: "es_AR",
    url: "/precios",
    siteName: configuracion.nameCompany,
    title,
    description,
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function Page() {
  return <PricingPage />;
}
