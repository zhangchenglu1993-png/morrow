"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoutButton } from "@/components/logout-button";

const LINKS = [
  { href: "/leaderboard", label: "爵位榜" },
  { href: "/governance", label: "共同治理" },
  { href: "/private", label: "私密区" },
  { href: "/invites", label: "邀请同行者" }
];

export function MobileMoreMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mobile-more">
      <button
        className="more-button"
        type="button"
        aria-label="更多导航"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        ⋯
      </button>
      {open ? (
        <>
          <button
            className="more-backdrop"
            type="button"
            aria-label="关闭菜单"
            onClick={() => setOpen(false)}
          />
          <div className="more-sheet" role="menu">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <LogoutButton />
          </div>
        </>
      ) : null}
    </div>
  );
}
