import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted">
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-2">
          {idx > 0 && <ChevronRight className="h-3 w-3 opacity-50" />}
          {item.href && idx < items.length - 1 ? (
            <Link href={item.href} className="transition-colors hover:text-charcoal">
              {item.label}
            </Link>
          ) : (
            <span className="text-charcoal">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
