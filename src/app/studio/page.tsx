import { getDossiersForStudio } from "@/lib/dossiers";
import AssistantCv from "./assistant-cv";

export const instant = false;

export default async function StudioPage() {
  const dossiers = await getDossiersForStudio();

  return (
    <div className="min-w-0">
      <header className="px-5 pb-4 pt-8 sm:px-8 lg:px-12 lg:pt-10">
        <div className="mx-auto max-w-[920px]">
          <h1 className="text-[26px] font-semibold tracking-tight text-[#23352d] sm:text-[30px]">Studio CV</h1>
          <p className="mt-1 text-sm text-[#78877f]">4 étapes : le client, le contenu (l’IA vous aide), la présentation, l’envoi.</p>
        </div>
      </header>
      <AssistantCv dossiers={dossiers} />
    </div>
  );
}
