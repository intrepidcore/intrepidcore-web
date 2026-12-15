const concepts = [
  "Modélisation numérique",
  "Analyse par éléments finis",
  "Solveurs déterministes",
  "Simulation Monte-Carlo",
  "Réseaux informés par la physique (PINN)",
  "Krigeage géostatistique",
  "Optimisation multiobjectif (NSGA-II)",
  "Mécanique des sols",
  "Hydraulique numérique",
  "Modélisation thermochimique",
];

export function ScientificTicker() {
  return (
    <section
      aria-label="Concepts scientifiques et méthodes de calcul"
      className="science-marquee border-y border-white/10 bg-[#080808] py-5"
    >
      <p className="sr-only">{concepts.join(", ")}</p>
      <div aria-hidden="true" className="science-marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="science-marquee-copy flex shrink-0 items-center">
            {concepts.map((concept, index) => (
              <span
                key={concept}
                className="flex shrink-0 items-center gap-6 whitespace-nowrap px-6 font-mono text-[10px] uppercase tracking-[0.15em] text-white/55 sm:text-xs"
              >
                {concept}
                {index < concepts.length - 1 && (
                  <span className="text-cyan" aria-hidden="true">
                    +
                  </span>
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
