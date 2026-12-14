import { lireJetonFormulaire } from "@/lib/formulaire";
import { LogoMark } from "../../logo";
import FormulaireClient from "./formulaire-client";

export const instant = false;

export default async function FormulairePage({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const valide = Boolean(await lireJetonFormulaire(jeton));

  return (
    <main className="min-h-screen bg-[#f6f7f5] px-4 py-6">
      <div className="mx-auto max-w-[640px]">
        <div className="mb-5 flex items-center gap-3">
          <LogoMark className="size-11 shrink-0" />
          <div>
            <p className="text-[15px] font-semibold text-[#13241f]">FDT Services</p>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8a6d1f]">Votre CV</p>
          </div>
        </div>
        {valide ? (
          <FormulaireClient jeton={jeton} />
        ) : (
          <p className="rounded-xl border border-[#e7eae6] bg-white p-5 text-sm text-[#526158]">
            Ce lien n’est plus valable. Demandez un nouveau lien à FDT Services.
          </p>
        )}
      </div>
    </main>
  );
}
