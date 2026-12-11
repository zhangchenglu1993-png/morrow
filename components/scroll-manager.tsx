"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function scrollToHash() {
  const hash = window.location.hash;
  if (!hash) return;
  const element = document.querySelector(hash);
  if (element) element.scrollIntoView({ block: "start", behavior: "instant" });
}

export function ScrollManager() {
  const pathname = usePathname();
  const isPop = useRef(false);
  const restoreTo = useRef<number | null>(null);
  const positions = useRef<Record<string, number>>({});

  useEffect(() => {
    const onScroll = () => {
      positions.current[window.location.pathname] = window.scrollY;
    };
    const onPop = () => {
      isPop.current = true;
      restoreTo.current = positions.current[window.location.pathname] ?? null;
      window.setTimeout(() => {
        isPop.current = false;
      }, 400);
    };
    const onHash = () => scrollToHash();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    if (isPop.current) {
      const target = restoreTo.current;
      restoreTo.current = null;
      if (target !== null) {
        window.setTimeout(() => {
          window.scrollTo({ top: target, left: 0, behavior: "instant" });
        }, 60);
      }
      return;
    }

    if (window.sessionStorage.getItem("morrow:scroll-plaza") === "1") {
      window.sessionStorage.removeItem("morrow:scroll-plaza");
      window.requestAnimationFrame(() => {
        const element = document.querySelector("#plaza");
        if (element) element.scrollIntoView({ block: "start", behavior: "instant" });
      });
      return;
    }

    if (window.location.hash) {
      window.requestAnimationFrame(() => scrollToHash());
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}
