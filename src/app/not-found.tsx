import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-ivory px-6 pt-28">
      <div className="max-w-xl text-center">
        <p className="eyebrow">Error 404</p>
        <h1 className="font-editorial mt-4 text-5xl font-light md:text-6xl">
          This room does not exist.
        </h1>
        <p className="mt-5 text-sm leading-relaxed text-muted">
          The page you are looking for may have been moved, unpublished, or renamed. Return to the
          LuxevaCare studio homepage or explore our portfolio.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-3 bg-charcoal px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-ivory transition-colors hover:bg-bronze"
          >
            Return Home <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/projects"
            className="border border-charcoal/25 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-charcoal hover:border-bronze hover:text-bronze"
          >
            Explore Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}
