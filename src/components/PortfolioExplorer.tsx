"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ProjectItem } from "@/lib/types";

export function PortfolioExplorer({ projects }: { projects: ProjectItem[] }) {
  const [sector, setSector] = useState<"All" | "Residential" | "Commercial">("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");

  const projectTypes = useMemo(() => {
    const set = new Set<string>(["All"]);
    projects.forEach((p) => {
      if (p.project_type) set.add(p.project_type);
    });
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (sector !== "All" && p.category !== sector) return false;
      if (typeFilter !== "All" && p.project_type !== typeFilter) return false;
      return true;
    });
  }, [projects, sector, typeFilter]);

  return (
    <div>
      {/* Editorial Filter Bar */}
      <div className="flex flex-col justify-between gap-6 border-y border-charcoal/12 py-6 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Residential", "Commercial"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setSector(tab);
                setTypeFilter("All");
              }}
              className={`px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors ${
                sector === tab
                  ? "bg-charcoal text-ivory"
                  : "border border-charcoal/15 text-charcoal/75 hover:border-bronze hover:text-charcoal"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {projectTypes.map((pt) => (
            <button
              key={pt}
              type="button"
              onClick={() => setTypeFilter(pt)}
              className={`px-3 py-1.5 text-xs transition-colors ${
                typeFilter === pt
                  ? "border-b border-bronze font-medium text-bronze"
                  : "text-muted hover:text-charcoal"
              }`}
            >
              {pt}
            </button>
          ))}
        </div>
      </div>

      {/* Asymmetric Editorial Masonry Grid */}
      {filtered.length === 0 ? (
        <div className="py-24 text-center text-sm text-muted">
          No projects match the selected filter. Try viewing all categories.
        </div>
      ) : (
        <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-12">
          {filtered.map((project, idx) => {
            // Alternating asymmetric editorial proportions (7/5, 5/7, 6/6)
            const pattern = idx % 4;
            const colClass =
              pattern === 0
                ? "md:col-span-7"
                : pattern === 1
                ? "md:col-span-5 md:mt-16"
                : pattern === 2
                ? "md:col-span-5"
                : "md:col-span-7 md:-mt-8";
            const aspectClass =
              pattern === 0 || pattern === 3 ? "aspect-[16/11]" : "aspect-[4/5]";

            return (
              <Link
                key={project.id}
                href={`/projects/${project.slug}`}
                data-cursor="VIEW"
                className={`group flex flex-col ${colClass}`}
              >
                <div className={`relative w-full overflow-hidden bg-stone-warm ${aspectClass}`}>
                  <Image
                    src={project.cover_image}
                    alt={project.cover_image_alt || project.title}
                    fill
                    quality={95}
                    sizes="(max-width: 768px) 100vw, 55vw"
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-obsidian/0 transition-colors duration-500 group-hover:bg-obsidian/15" />
                  <div className="absolute left-4 top-4 flex gap-2">
                    <span className="bg-ivory/90 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-charcoal">
                      {project.category}
                    </span>
                    {project.before_image && project.after_image && (
                      <span className="bg-obsidian/85 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-ivory">
                        Before & After
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-charcoal/12 pb-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">
                      {project.project_type} · {project.location}
                    </p>
                    <h2 className="font-editorial mt-1.5 text-2xl font-light text-charcoal transition-colors group-hover:text-bronze md:text-3xl">
                      {project.title}
                    </h2>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-bronze" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{project.summary}</p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
