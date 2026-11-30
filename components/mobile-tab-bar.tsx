"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MEMBER_TABS = [
  { href: "/", label: "广场", icon: "☀️" },
  { href: "/calendar", label: "日历", icon: "📅" },
  { href: "/together", label: "一起", icon: "🌿" },
  { href: "/people", label: "同行者", icon: "👥" },
  { href: "/inbox", label: "回应", icon: "💬" }
];

const GUEST_TABS = [
  { href: "/", label: "广场", icon: "☀️" },
  { href: "/leaderboard", label: "爵位榜", icon: "🏅" },
  { href: "/governance", label: "治理", icon: "🌱" },
  { href: "/login", label: "登录", icon: "🔑" }
];

export function MobileTabBar({
  inboxUnread,
  isLoggedIn
}: {
  inboxUnread: number;
  isLoggedIn: boolean;
}) {
  const pathname = usePathname();
  const tabs = isLoggedIn ? MEMBER_TABS : GUEST_TABS;

  return (
    <nav className="mobile-tab-bar" aria-label="底部导航">
      {tabs.map((tab) => {
        const active =
          tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={active ? "active" : ""}
            aria-current={active ? "page" : undefined}
          >
            <span className="tab-icon" aria-hidden="true">
              {tab.icon}
            </span>
            <span className="tab-label">{tab.label}</span>
            {tab.href === "/inbox" && inboxUnread > 0 ? (
              <span className="tab-badge">{inboxUnread}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
