import { getDossiersForStudio } from "@/lib/dossiers";
import StudioWorkspace from "./studio-workspace";

export const instant = false;

export default async function StudioPage() {
  const dossiers = await getDossiersForStudio();

  return <StudioWorkspace dossiers={dossiers} />;
}
