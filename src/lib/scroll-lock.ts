"use client";

import { useEffect } from "react";

let lockCount = 0;
let savedScrollY = 0;
let savedStyles: {
  htmlOverflow: string;
  htmlOverscroll: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyOverflow: string;
  bodyOverscroll: string;
} | null = null;

function applyScrollLock() {
  if (typeof window === "undefined") return;
  if (lockCount === 0) {
    const html = document.documentElement;
    const body = document.body;
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    savedStyles = {
      htmlOverflow: html.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyLeft: body.style.left,
      bodyRight: body.style.right,
      bodyWidth: body.style.width,
      bodyOverflow: body.style.overflow,
      bodyOverscroll: body.style.overscrollBehavior,
    };

    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";

    body.style.position = "fixed";
    body.style.top = `-${savedScrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";

    window.dispatchEvent(new CustomEvent("luxevacare:scroll-lock", { detail: { locked: true } }));
  }
  lockCount += 1;
}

function releaseScrollLock() {
  if (typeof window === "undefined" || lockCount === 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    const html = document.documentElement;
    const body = document.body;

    if (savedStyles) {
      html.style.overflow = savedStyles.htmlOverflow;
      html.style.overscrollBehavior = savedStyles.htmlOverscroll;
      body.style.position = savedStyles.bodyPosition;
      body.style.top = savedStyles.bodyTop;
      body.style.left = savedStyles.bodyLeft;
      body.style.right = savedStyles.bodyRight;
      body.style.width = savedStyles.bodyWidth;
      body.style.overflow = savedStyles.bodyOverflow;
      body.style.overscrollBehavior = savedStyles.bodyOverscroll;
      savedStyles = null;
    }

    window.scrollTo(0, savedScrollY);
    window.dispatchEvent(new CustomEvent("luxevacare:scroll-lock", { detail: { locked: false } }));
  }
}

/**
 * Locks background page scrolling (including iOS Safari touch-scroll bounce & Lenis)
 * while a modal, drawer, or full-screen mobile overlay is open.
 */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    applyScrollLock();
    return () => {
      releaseScrollLock();
    };
  }, [locked]);
}
