import { getDossiersForStudio } from "@/lib/dossiers";
import AssistantIA from "./assistant-ia";
import StudioWorkspace from "./studio-workspace";

export const instant = false;

export default async function StudioPage() {
  const dossiers = await getDossiersForStudio();

  return (
    <div className="min-w-0">
      <StudioWorkspace dossiers={dossiers} />
      <AssistantIA dossiers={dossiers} />
    </div>
  );
}
