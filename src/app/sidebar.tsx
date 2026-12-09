"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  {
    label: "Tableau de bord",
    href: "/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    label: "Clients",
    href: "/clients",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3.5 7.5h7l2 2h8v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11Z" />
        <path d="M3.5 7.5v-2a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v2" />
      </svg>
    ),
  },
  {
    label: "Studio CV",
    href: "/studio",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M9 8h6M9 12h6M9 16h3" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  // La page de connexion s'affiche sans menu.
  if (pathname === "/connexion") return null;

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#172a25] px-5 py-6 text-white md:min-h-screen md:w-[248px] md:px-4">
      <Link href="/" className="mb-9 flex items-center gap-3 px-2">
        <span className="flex size-10 items-center justify-center rounded-xl bg-[#d7e8d9] text-[#203a2e]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-5"
            aria-hidden="true"
          >
            <path d="M5 18.5V5.5h4.5l5 8v-8H19v13h-4.5l-5-8v8H5Z" />
          </svg>
        </span>
        <span>
          <span className="block text-sm font-semibold tracking-wide">
            FDT CV Studio
          </span>
          <span className="mt-0.5 block text-xs text-[#aab9b2]">
            Espace de gestion
          </span>
        </span>
      </Link>

      <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8fa49a]">
        Espace de travail
      </p>
      <nav aria-label="Navigation principale" className="space-y-1">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
                isActive
                  ? "bg-[#2b4339] font-medium text-white"
                  : "text-[#bdc9c2] hover:bg-[#22382f] hover:text-white"
              }`}
            >
              <span className="size-[18px] [&_svg]:size-full [&_svg]:stroke-current [&_svg]:stroke-[1.7]">
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden rounded-xl border border-[#34483f] bg-[#20372e] p-4 md:block">
        <div className="mb-2 flex size-8 items-center justify-center rounded-lg bg-[#d7e8d9] text-[#315642]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="size-4"
            aria-hidden="true"
          >
            <path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18" />
          </svg>
        </div>
        <p className="text-xs font-medium text-white">Un CV à créer ?</p>
        <p className="mt-1 text-[11px] leading-5 text-[#b3c1b9]">
          Ouvrez un nouveau dossier pour commencer.
        </p>
      </div>

      <div className="mt-5 flex items-center gap-3 border-t border-[#34483f] px-2 pt-5">
        <span className="flex size-9 items-center justify-center rounded-full bg-[#d7e8d9] text-xs font-semibold text-[#315642]">
          FD
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium">FDT Services</span>
          <span className="mt-0.5 block text-[11px] text-[#aab9b2]">
            Espace interne
          </span>
        </span>
      </div>

      <form action="/api/deconnexion" method="post" className="mt-4 px-2">
        <button
          type="submit"
          className="w-full rounded-lg border border-[#34483f] px-3 py-2 text-xs font-medium text-[#bdc9c2] transition hover:bg-[#22382f] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Se déconnecter
        </button>
      </form>
    </aside>
  );
}
