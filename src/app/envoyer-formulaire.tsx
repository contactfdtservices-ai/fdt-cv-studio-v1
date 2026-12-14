"use client";

import { useState } from "react";

/** Crée un lien de formulaire et l'envoie au client par WhatsApp. */
export default function EnvoyerFormulaire() {
  const [ouvert, setOuvert] = useState(false);
  const [prenom, setPrenom] = useState("");
  const [numero, setNumero] = useState("");
  const [url, setUrl] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);

  async function creer() {
    setErreur(null);
    try {
      const res = await fetch("/api/formulaire/lien", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Lien impossible à créer.");
      setUrl(data.url);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Lien impossible à créer.");
    }
  }

  const message = `Bonjour${prenom ? ` ${prenom}` : ""}, voici le formulaire pour préparer votre CV avec FDT Services (5 minutes, vous pouvez dicter au lieu d'écrire) : ${url}`;
  const chiffres = numero.replace(/\D/g, "");
  const wa = `https://wa.me/${chiffres ? (chiffres.startsWith("224") ? chiffres : `224${chiffres}`) : ""}?text=${encodeURIComponent(message)}`;

  if (!ouvert) {
    return (
      <button type="button" onClick={() => setOuvert(true)} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#cbd8ce] bg-white px-4 text-[13px] font-medium text-[#315d47] hover:bg-[#f7faf6]">
        Envoyer le formulaire au client
      </button>
    );
  }

  return (
    <div className="w-full rounded-xl border border-[#e7eae6] bg-white p-4 sm:max-w-[420px]">
      <p className="text-sm font-semibold text-[#23352d]">Formulaire à remplir par le client</p>
      <p className="mt-1 text-xs text-[#89958e]">Le dossier arrivera avec le statut « À relire ». Lien valable 14 jours, un seul envoi.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <input aria-label="Prénom du client" placeholder="Prénom (facultatif)" value={prenom} onChange={(e) => setPrenom(e.target.value)} className="h-10 rounded-lg border border-[#dfe5df] px-3 text-sm" />
        <input aria-label="Numéro WhatsApp du client" placeholder="WhatsApp : 6.. .. .. .." inputMode="tel" value={numero} onChange={(e) => setNumero(e.target.value)} className="h-10 rounded-lg border border-[#dfe5df] px-3 text-sm" />
      </div>
      {!url ? (
        <button type="button" onClick={creer} className="mt-3 h-10 w-full rounded-lg bg-[#315d47] text-sm font-medium text-white">Créer le lien</button>
      ) : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <a href={wa} target="_blank" rel="noopener" className="inline-flex h-10 items-center justify-center rounded-lg bg-[#315d47] text-sm font-medium text-white">Envoyer sur WhatsApp</a>
          <button type="button" onClick={async () => { await navigator.clipboard.writeText(message).catch(() => undefined); setCopie(true); }} className="h-10 rounded-lg border border-[#cbd8ce] text-sm font-medium text-[#315d47]">
            {copie ? "Message copié" : "Copier le message"}
          </button>
        </div>
      )}
      {erreur && <p role="alert" className="mt-2 text-sm text-red-700">{erreur}</p>}
    </div>
  );
}
