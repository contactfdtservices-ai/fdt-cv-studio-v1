import Link from "next/link";
import { getDossiers, getInitials, getStatusStyle } from "@/lib/dossiers";

export const instant = false;

export default async function Home() {
  const dossiers = await getDossiers();
  const stats = [
    {
      label: "Dossiers actifs",
      value: dossiers.filter((dossier) => dossier.statut === "En cours")
        .length,
      note: "Dossiers en cours de traitement",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 19.5h16M6 16V9l6-4 6 4v7" />
          <path d="M9 16v-4h6v4" />
        </svg>
      ),
      iconStyle: "bg-[#eaf4ef] text-[#3d8061]",
    },
    {
      label: "En attente",
      value: dossiers.filter((dossier) => dossier.statut === "En attente client")
        .length,
      note: "Dossiers en attente du client",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
      iconStyle: "bg-[#fff3e5] text-[#c78435]",
    },
    {
      label: "Dossiers terminés",
      value: dossiers.filter((dossier) => dossier.statut === "Terminé").length,
      note: "Dossiers marqués comme terminés",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M7 3.5h7l5 5v12H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
          <path d="M14 3.5v5h5M9 14l2 2 4-4" />
        </svg>
      ),
      iconStyle: "bg-[#edf1fb] text-[#637bb6]",
    },
  ];

  return (
    <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-[1180px]">
          <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-xs font-medium text-[#78877f]">
                FDT Services <span className="px-1 text-[#b2bbb5]">/</span>{" "}
                Vue d’ensemble
              </p>
              <h1 className="text-[26px] font-semibold tracking-tight text-[#23352d] sm:text-[30px]">
                Tableau de bord
              </h1>
              <p className="mt-1.5 text-sm text-[#78877f]">
                Retrouvez l’activité de vos dossiers CV en un coup d’œil.
              </p>
            </div>
            <Link
              href="/dossiers/nouveau"
              className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-lg bg-[#315d47] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#274d3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315d47]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="size-4"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Nouveau dossier
            </Link>
          </header>

          <section aria-label="Statistiques des dossiers" className="mb-9">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {stats.map((stat) => (
                <article
                  key={stat.label}
                  className="rounded-xl border border-[#e7eae6] bg-white p-5 shadow-[0_2px_8px_rgba(29,48,38,0.03)]"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-[13px] font-medium text-[#68776f]">
                      {stat.label}
                    </p>
                    <span
                      className={`flex size-9 items-center justify-center rounded-lg ${stat.iconStyle} [&_svg]:size-[18px] [&_svg]:stroke-current [&_svg]:stroke-[1.7]`}
                    >
                      {stat.icon}
                    </span>
                  </div>
                  <p className="mt-4 text-[32px] font-semibold leading-none tracking-tight text-[#263a30]">
                    {stat.value}
                  </p>
                  <p className="mt-2.5 text-xs text-[#89958e]">{stat.note}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-[#e7eae6] bg-white shadow-[0_2px_8px_rgba(29,48,38,0.03)]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#edf0ed] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <h2 className="text-[15px] font-semibold text-[#2c3b33]">
                  Dossiers clients
                </h2>
                <p className="mt-1 text-xs text-[#89958e]">
                  Dossiers enregistrés dans Supabase
                </p>
              </div>
              <Link
                href="/clients"
                className="text-xs font-medium text-[#47785b] hover:text-[#315d47]"
              >
                Voir tous les clients
                <span aria-hidden="true" className="ml-1">
                  →
                </span>
              </Link>
            </div>

            <div className="divide-y divide-[#f0f2f0]">
              {dossiers.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-[#89958e] sm:px-6">
                  Aucun dossier client enregistré pour le moment.
                </p>
              ) : (
                dossiers.map((dossier, index) => (
                  <article
                    key={`${dossier.email}-${index}`}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#eaf4ef] text-xs font-semibold text-[#3d8061]"
                        aria-hidden="true"
                      >
                        {getInitials(dossier)}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-[13px] font-medium text-[#34443b]">
                          {dossier.prenom} {dossier.nom}
                        </h3>
                        <p className="mt-1 truncate text-xs text-[#89958e]">
                          {dossier.poste}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4 pl-[52px] sm:justify-end sm:pl-0">
                      <span className="truncate text-xs text-[#89958e]">
                        {dossier.email}
                      </span>
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium ${getStatusStyle(dossier.statut)}`}
                      >
                        {dossier.statut}
                      </span>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>
      </div>
    </main>
  );
}
