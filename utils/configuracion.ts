const whatsappPhoneNumber = "5491122975538";
const legalCompanyName = "Beemo S.A.S.";

export const configuracion = {
  nameCompany: "Beemo",
  legalCompanyName,
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  seoDescription: "Gestión de campañas de Google Ads y desarrollo de páginas web orientadas a conversiones para captar clientes. También creamos software a medida y soluciones de inteligencia artificial.",
  email: "Contacto@Beemo.com.ar",
  location: "Plar, Buenos Aires, Argentina.",
  allyName: "Beemo AI",
  copyright: `© ${new Date().getFullYear()} ${legalCompanyName}. Todos los derechos reservados.`,
  whatsapp: {
    phoneNumber: whatsappPhoneNumber,
    url: `https://wa.me/${whatsappPhoneNumber}`,
  },
} as const;