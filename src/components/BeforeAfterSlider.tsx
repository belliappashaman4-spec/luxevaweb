"use client";

import { useState } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeLabel = "Before Renovation",
  afterLabel = "After LuxevaCare",
}: {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const [position, setPosition] = useState(52);

  return (
    <div className="space-y-4">
      <div
        data-cursor="DRAG"
        className="relative aspect-[16/10] w-full select-none overflow-hidden bg-stone-warm"
      >
        {/* After image (full background) */}
        <Image
          src={afterImage}
          alt={afterLabel}
          fill
          sizes="(max-width: 1024px) 100vw, 80vw"
          className="object-cover"
        />

        {/* Before image clipped to slider position */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={beforeImage}
            alt={beforeLabel}
            fill
            sizes="(max-width: 1024px) 100vw, 80vw"
            className="object-cover"
          />
        </div>

        {/* Vertical Architectural Divider */}
        <div
          className="pointer-events-none absolute inset-y-0 w-[1.5px] bg-ivory shadow-[0_0_16px_rgba(0,0,0,0.45)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/60 bg-obsidian/85 text-ivory backdrop-blur-sm">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-4 top-4 bg-obsidian/75 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-ivory backdrop-blur-sm">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-4 top-4 bg-ivory/90 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-charcoal backdrop-blur-sm">
          {afterLabel}
        </span>

        {/* Accessible range input overlaid */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          aria-label="Compare before and after renovation"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="text-xs text-muted">
        Drag horizontally or use arrow keys to inspect the architectural transformation.
      </p>
    </div>
  );
}
