"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function PlazaLink({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <a
      className={className}
      href="#plaza"
      onClick={(event) => {
        if (pathname !== "/") return;
        event.preventDefault();
        const target = document.querySelector("#plaza");
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", "#plaza");
      }}
    >
      {children}
    </a>
  );
}
