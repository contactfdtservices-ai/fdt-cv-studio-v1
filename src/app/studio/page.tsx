import { getDossiersForStudio } from "@/lib/dossiers";
import AssistantIA from "./assistant-ia";
import ExportCv from "./export-cv";

export const instant = false;

export default async function StudioPage() {
  const dossiers = await getDossiersForStudio();

  return (
    <div className="min-w-0">
      <main className="px-5 pb-6 pt-8 sm:px-8 lg:px-12 lg:pt-10">
        <div className="mx-auto max-w-[1180px]">
          <p className="mb-2 text-xs font-medium text-[#78877f]">
            FDT Services <span className="px-1 text-[#b2bbb5]">/</span> Création
          </p>
          <h1 className="text-[26px] font-semibold tracking-tight text-[#23352d] sm:text-[30px]">
            Studio de Création CV
          </h1>
          <p className="mt-1.5 text-sm text-[#78877f]">
            Choisissez un client, un domaine et une formule, vérifiez l’aperçu, puis téléchargez le CV en PDF ou en Word.
          </p>
        </div>
      </main>
      <ExportCv dossiers={dossiers} />
      <AssistantIA dossiers={dossiers} />
    </div>
  );
}
