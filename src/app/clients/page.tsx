import Link from "next/link";
import { getDossiers, getInitials, getStatusStyle } from "@/lib/dossiers";
import EnvoyerFormulaire from "../envoyer-formulaire";

export const instant = false;

export default async function ClientsPage() {
  const clients = await getDossiers();

  return (
    <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      <div className="mx-auto max-w-[1180px]">
        <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <p className="mb-2 text-xs font-medium text-[#78877f]">
              FDT Services <span className="px-1 text-[#b2bbb5]">/</span>{" "}
              Gestion
            </p>
            <h1 className="text-[26px] font-semibold tracking-tight text-[#23352d] sm:text-[30px]">
              Mes Clients
            </h1>
            <p className="mt-1.5 text-sm text-[#78877f]">
              Retrouvez les clients et leurs dossiers CV.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <EnvoyerFormulaire />
            <Link
              href="/dossiers/nouveau"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#315d47] px-4 text-[13px] font-medium text-white shadow-sm transition hover:bg-[#274d3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315d47]"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                +
              </span>
              Nouveau dossier
            </Link>
          </div>
        </header>

        <section
          aria-labelledby="clients-heading"
          className="overflow-hidden rounded-xl border border-[#e7eae6] bg-white shadow-[0_2px_8px_rgba(29,48,38,0.03)]"
        >
          <div className="border-b border-[#edf0ed] px-5 py-5 sm:px-6">
            <h2
              id="clients-heading"
              className="text-[15px] font-semibold text-[#2c3b33]"
            >
              Dossiers clients
            </h2>
            <p className="mt-1 text-xs text-[#89958e]">
              {clients.length} dossier{clients.length > 1 ? "s" : ""} enregistré
              {clients.length > 1 ? "s" : ""}
            </p>
          </div>
          <div className="divide-y divide-[#f0f2f0]">
            {clients.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-[#89958e] sm:px-6">
                Aucun dossier client enregistré pour le moment.
              </p>
            ) : (
              clients.map((client, index) => (
                <Link
                  key={`${client.email}-${index}`}
                  href={`/studio?client=${encodeURIComponent(client.email)}`}
                  className="flex flex-col gap-3 px-5 py-4 transition hover:bg-[#f9fbf8] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#315d47] sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#eaf4ef] text-xs font-semibold text-[#3d8061]"
                      aria-hidden="true"
                    >
                      {getInitials(client)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[13px] font-medium text-[#34443b]">
                        {client.prenom} {client.nom}
                      </h3>
                      <p className="mt-1 truncate text-xs text-[#89958e]">
                        {client.poste} <span className="px-1">·</span>{" "}
                        {client.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 self-start sm:self-auto">
                    <span
                      className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium ${getStatusStyle(client.statut)}`}
                    >
                      {client.statut}
                    </span>
                    <span className="whitespace-nowrap text-xs font-medium text-[#47785b]">
                      {client.statut === "À relire" ? "Relire" : "Créer le CV"} <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
