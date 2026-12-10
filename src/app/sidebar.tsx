"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "./logo";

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
  {
    label: "Dossier express",
    href: "/dossiers/importer",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  // La connexion et le formulaire public du client s'affichent sans menu.
  if (pathname === "/connexion" || pathname.startsWith("/formulaire")) return null;

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#13241f] px-5 py-6 text-white md:min-h-screen md:w-[248px] md:px-4">
      <Link href="/" className="mb-9 flex items-center gap-3 px-2">
        <LogoMark className="size-11 shrink-0" />
        <span>
          <span className="block text-[15px] font-semibold tracking-wide">
            FDT Services
          </span>
          <span className="mt-0.5 block text-[11px] uppercase tracking-[0.14em] text-[#e0b84c]">
            CV Studio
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
              className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
                isActive
                  ? "bg-[#24392f] font-medium text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-[#e0b84c]"
                  : "text-[#bdc9c2] hover:bg-[#1d3229] hover:text-white"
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

      <div className="mt-auto hidden rounded-xl border border-[#2f463b] bg-[#1b3027] p-4 md:block">
        <p className="text-xs font-medium text-white">Un CV à créer ?</p>
        <p className="mt-1 text-[11px] leading-5 text-[#b3c1b9]">
          Client pressé : Dossier express, l’IA remplit tout à partir de ses fichiers et notes vocales.
        </p>
        <Link
          href="/dossiers/nouveau"
          className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-[#e0b84c] text-xs font-semibold text-[#13241f] transition hover:bg-[#ebc965] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          + Nouveau dossier
        </Link>
        <Link
          href="/dossiers/importer"
          className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-lg border border-[#e0b84c]/60 text-xs font-medium text-[#e0b84c] transition hover:bg-[#24392f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Dossier express
        </Link>
      </div>

      <p className="mt-5 px-2 text-center text-[10px] uppercase tracking-[0.18em] text-[#7f958b] md:text-left">
        Foi · Détermination · Travail
      </p>

      <form action="/api/deconnexion" method="post" className="mt-4 px-2">
        <button
          type="submit"
          className="w-full rounded-lg border border-[#2f463b] px-3 py-2 text-xs font-medium text-[#bdc9c2] transition hover:bg-[#1d3229] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Se déconnecter
        </button>
      </form>
    </aside>
  );
}
