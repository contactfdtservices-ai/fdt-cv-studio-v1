"use client";

import { useEffect, useRef, useState } from "react";

type Resultats = ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
type Reconnaissance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { resultIndex: number; results: Resultats }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type Fenetre = { SpeechRecognition?: new () => Reconnaissance; webkitSpeechRecognition?: new () => Reconnaissance };

const constructeur = () => {
  const w = window as unknown as Fenetre;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/** Bouton de dictée vocale (français). Invisible si le navigateur ne la propose pas. */
export default function Dictee({ onTexte, libelle = "Dicter" }: { onTexte: (texte: string) => void; libelle?: string }) {
  const [disponible, setDisponible] = useState(false);
  const [actif, setActif] = useState(false);
  const reco = useRef<Reconnaissance | null>(null);
  const rappel = useRef(onTexte);

  useEffect(() => {
    rappel.current = onTexte;
  }, [onTexte]);

  useEffect(() => {
    setDisponible(Boolean(constructeur()));
    return () => reco.current?.stop();
  }, []);

  function basculer() {
    if (actif) {
      reco.current?.stop();
      return;
    }
    const C = constructeur();
    if (!C) return;
    const r = new C();
    r.lang = "fr-FR";
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (e) => {
      let texte = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) texte += e.results[i][0].transcript;
      }
      if (texte.trim()) rappel.current?.(texte.trim());
    };
    r.onend = () => setActif(false);
    r.onerror = () => setActif(false);
    reco.current = r;
    r.start();
    setActif(true);
  }

  if (!disponible) return null;
  return (
    <button
      type="button"
      onClick={basculer}
      aria-pressed={actif}
      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition ${
        actif ? "border-[#b45f4a] bg-[#fdf1ee] text-[#a34c3b]" : "border-[#cbd8ce] bg-white text-[#315d47] hover:bg-[#f7faf6]"
      }`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" strokeLinecap="round" />
      </svg>
      {actif ? "Arrêter la dictée" : libelle}
    </button>
  );
}
