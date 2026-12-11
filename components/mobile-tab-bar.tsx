"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Tab = { href: string; label: string; icon: string; plaza?: boolean };

const MEMBER_TABS: Tab[] = [
  { href: "/", label: "广场", icon: "☀️", plaza: true },
  { href: "/calendar", label: "日历", icon: "📅" },
  { href: "/together", label: "一起", icon: "🌿" },
  { href: "/people", label: "同行者", icon: "👥" },
  { href: "/inbox", label: "回应", icon: "💬" }
];

const GUEST_TABS: Tab[] = [
  { href: "/", label: "广场", icon: "☀️", plaza: true },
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

  function goPlaza(event: React.MouseEvent) {
    if (pathname === "/") {
      event.preventDefault();
      const target = document.querySelector("#plaza");
      if (!target) return;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", "#plaza");
      return;
    }
    window.sessionStorage.setItem("morrow:scroll-plaza", "1");
  }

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
            onClick={tab.plaza ? goPlaza : undefined}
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
