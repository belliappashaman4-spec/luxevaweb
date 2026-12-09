"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

/**
 * Line-by-line clipped editorial headline reveal.
 */
export function LineReveal({
  lines,
  as = "h2",
  className = "",
  delay = 0,
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });
  const Tag = as;

  return (
    <div ref={ref}>
      <Tag className={className}>
        {lines.map((line, i) => (
          <span key={i} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className="block"
              initial={{ y: "105%", opacity: 0.2 }}
              animate={inView ? { y: "0%", opacity: 1 } : { y: "105%", opacity: 0.2 }}
              transition={{ duration: 0.9, delay: delay + i * 0.11, ease: EASE_EDITORIAL }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </Tag>
    </div>
  );
}

/**
 * Restrained architectural fade + vertical glide.
 */
export function FadeReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.85, delay, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Curtain mask reveal + optional GSAP scroll parallax for interior photography.
 */
export function ParallaxImage({
  src,
  alt,
  aspectClass = "aspect-[4/3]",
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  parallax = true,
  cursorLabel,
}: {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  parallax?: boolean;
  cursorLabel?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!parallax) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !containerRef.current || !imgWrapRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgWrapRef.current,
        { yPercent: -6, scale: 1.1 },
        {
          yPercent: 6,
          scale: 1.03,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [parallax]);

  return (
    <motion.div
      ref={containerRef}
      data-cursor={cursorLabel || undefined}
      className={`relative overflow-hidden bg-stone-warm ${aspectClass} ${className}`}
      initial={{ clipPath: "inset(8% 0% 0% 0%)", opacity: 0.7 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 1.05, ease: EASE_EDITORIAL }}
    >
      <div ref={imgWrapRef} className="relative h-full w-full will-change-transform">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          quality={95}
          sizes={sizes}
          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
        />
      </div>
    </motion.div>
  );
}

/**
 * Scroll-triggered architectural number counter.
 */
export function AnimatedCounter({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const duration = 1200;
    const start = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

/**
 * Smooth page transition wrapper.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
    >
      {children}
    </motion.div>
  );
}
