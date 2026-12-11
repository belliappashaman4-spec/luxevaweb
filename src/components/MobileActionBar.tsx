"use client";

import { usePathname } from "next/navigation";
import { Calculator, MessageCircle, Phone } from "lucide-react";
import { openQuoteModal } from "@/components/BookConsultationModal";

export function MobileActionBar({
  phone = "+91 89015 83221",
  whatsappNumber = "918901583221",
}: {
  phone?: string;
  whatsappNumber?: string;
}) {
  const pathname = usePathname();
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/client-portal") ||
    pathname.startsWith("/mobile-preview")
  )
    return null;

  const telHref = `tel:${phone.replace(/[^+\d]/g, "")}`;
  const waHref = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello LuxevaCare, I'd like to discuss interior design for my Bengaluru property."
  )}`;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[75] border-t border-ivory/15 bg-obsidian/95 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
        <a
          href={telHref}
          className="flex items-center justify-center gap-1.5 border border-ivory/25 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory active:bg-ivory/10"
        >
          <Phone className="h-3.5 w-3.5 text-bronze-light" />
          Call
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 bg-brand-navy py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory active:opacity-90"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={() => openQuoteModal("Mobile Free Estimate")}
          className="flex items-center justify-center gap-1.5 bg-bronze py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory active:bg-bronze-dark"
        >
          <Calculator className="h-3.5 w-3.5" />
          Free Quote
        </button>
      </div>
    </div>
  );
}
