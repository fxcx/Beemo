import type { ReactNode } from "react";
import { configuracion } from "@/utils/configuracion";

type WhatsAppCtaProps = {
  children: ReactNode;
  className: string;
  message: string;
};

export function WhatsAppCta({ children, className, message }: WhatsAppCtaProps) {
  const href = new URL(configuracion.whatsapp.url);
  href.searchParams.set("text", message);

  return (
    <a
      href={href.toString()}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}
