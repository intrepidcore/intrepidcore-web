"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
  Parcours d'un calcul dans LCPI, tel que nos publications le décrivent :
  contrôle avant calcul, moteur natif, références tenues à part par le laboratoire,
  résultat accompagné de sa provenance. Chaque étape s'allume à son tour ;
  un clic sur une étape l'explique.
*/
const STEPS = [
  {
    t: "Modèle",
    d: "Le projet réunit le réseau, l'ouvrage ou le bassin, ses données et ses charges. Plusieurs disciplines cohabitent dans le même fichier de projet.",
  },
  {
    t: "Contrôle avant calcul",
    d: "Le moteur vérifie que le modèle est calculable. En structures, si les appuis ne bloquent pas les six mouvements d'un corps rigide, il refuse de calculer et nomme la raison.",
  },
  {
    t: "Calcul natif",
    d: "Les moteurs livrés avec LCPI sont les nôtres. Aucun des logiciels tiers qui servent de référence au laboratoire n'est livré dans l'installation standard.",
  },
  {
    t: "Références",
    d: "EPANET, CalculiX, code_aster et Gmsh restent à part, comme outils de contrôle. Le maillage hors du domaine éprouvé est jugé contre Gmsh, et le meilleur est conservé.",
  },
  {
    t: "Résultat et provenance",
    d: "Chaque résultat garde l'empreinte du fichier d'entrée et la capacité qui l'a produit, avec son statut de preuve : implémentée, testée ou qualifiée.",
  },
];

export function CalcPipeline() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 2600);
    return () => window.clearInterval(t);
  }, [auto, visible]);

  return (
    <div ref={ref} className="grid-12 gap-y-8">
      <ol className="col-span-12 lg:col-span-7" aria-label="Étapes d'un calcul">
        {STEPS.map((s, i) => (
          <li key={s.t} className="relative">
            <button
              type="button"
              onClick={() => {
                setAuto(false);
                setStep(i);
              }}
              aria-pressed={step === i}
              className="group flex w-full items-center gap-5 border-t border-line py-5 text-left"
            >
              <span
                aria-hidden
                className={cn(
                  "relative grid h-9 w-9 shrink-0 place-items-center border text-small tabular-nums transition-colors duration-300",
                  step === i ? "border-cyan bg-cyan text-night" : step > i ? "border-ink text-ink" : "border-line-strong text-ink-3",
                )}
              >
                {i + 1}
              </span>
              <span className={cn("text-h4 font-light transition-colors", step === i ? "text-ink" : "text-ink-2 group-hover:text-ink")}>{s.t}</span>
              <span aria-hidden className="relative ml-auto hidden h-px w-24 overflow-hidden bg-line sm:block">
                <span
                  className="absolute inset-y-0 left-0 bg-cyan"
                  style={{ width: step === i ? "100%" : "0%", transition: step === i && auto ? "width 2600ms linear" : "width 200ms" }}
                />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="col-span-12 lg:col-span-4 lg:col-start-9" aria-live="polite">
        <div className="border-l-2 border-cyan pl-6">
          <p className="text-small text-ink-3">
            Étape {step + 1} sur {STEPS.length}
          </p>
          <h3 className="mt-2 text-h3 font-light tracking-[-0.015em]">{STEPS[step].t}</h3>
          <p className="mt-4 text-body text-ink-2">{STEPS[step].d}</p>
        </div>
        {!auto ? (
          <button type="button" onClick={() => setAuto(true)} className="mt-6 text-small text-cyan-ink underline underline-offset-4">
            Reprendre le défilement
          </button>
        ) : null}
      </div>
    </div>
  );
}
