import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/ui/FadeIn";
import { StickyReveal } from "@/components/ui/StickyReveal";
import { HorizontalScrollCarousel } from "@/components/ui/HorizontalScrollCarousel";
import { HeroCarousel } from "@/components/ui/HeroCarousel";
import { ProductTabs } from "@/components/ui/ProductTabs";
import { ScientificTicker } from "@/components/ui/ScientificTicker";
import { TestimonialsCarousel } from "@/components/ui/TestimonialsCarousel";

const productsData = [
  {
    id: "lcpi",
    name: "LCPI",
    tag: "0.1 — Hydraulique & Structure",
    image: "/lcpi_mockup_1781920015282.png",
    href: "/produits/lcpi",
    features: ["Solveur Hardy-Cross et BFS", "Dimensionnement hydraulique", "Conformité BAEL 91"],
    description:
      "Solveurs déterministes pour l'analyse structurelle et le dimensionnement des réseaux. Intégration native des algorithmes de résolution (Hardy-Cross, BFS) et conformité stricte aux normes internationales (BAEL 91).",
  },
  {
    id: "atlas",
    name: "Atlas",
    tag: "0.2 — Intelligence Spatiale",
    image: "/atlas_mockup_1781920004813.png",
    href: "/produits/atlas",
    features: ["Krigeage KED / RK", "Caractérisation RGA et VBS", "Données sur 56 600 km²"],
    description:
      "Cartographie prédictive et modélisation géostatistique. Analyse spatiale par krigeage (KED, RK) et caractérisation minéralogique (RGA, VBS) couvrant plus de 56 600 km² sur les bassins sédimentaires et zones géologiques prioritaires.",
  },
  {
    id: "ignis",
    name: "IgnisCore",
    tag: "0.3 — Énergie & Thermochimie",
    image: "/ignis_mockup_1781920024909.png",
    href: "/produits/igniscore",
    features: ["Moteur thermochimique BioCore", "Valorisation de la biomasse", "Dimensionnement énergétique"],
    description:
      "Modélisation des processus de valorisation de la biomasse. Le moteur BioCore anticipe le comportement thermochimique pour dimensionner les infrastructures énergétiques de demain.",
  },
];

const heroImages = [
  "/visuel/forage-nocturne.jpg",
  "/visuel/barrage-hydraulique.jpg",
  "/visuel/ingenieur-terrain.jpg",
  "/visuel/reacteur-industriel.jpg",
  "/visuel/structure-01.jpg",
  "/visuel/equipe-mission.jpg",
  "/visuel/structure-02.jpg",
  "/visuel/structure-03.jpg",
  "/visuel/terrain-vierge.jpg",
];

const standardsData = [
  {
    title: "Auditabilité Totale",
    description:
      "Chaque calcul expose ses formules, normes appliquées et hypothèses d'entrée. Une transparence absolue pour une validation inattaquable par les pairs.",
    progress: 100,
    metrics: ["Ed25519 + SHA3-256", "ISO-COMPLIANT"],
    image: "/visuel/structure-01.jpg",
  },
  {
    title: "Ancrage Local",
    description:
      "Intégration native des paramètres climatiques, géologiques et matériels de l'Afrique de l'Ouest. Nous ne transposons pas, nous modélisons la réalité locale.",
    progress: 85,
    metrics: ["GEO-DATA", "CLIMATOLOGY"],
    image: "/visuel/structure-02.jpg",
  },
  {
    title: "Rigueur Mathématique",
    description:
      "Nos modèles d'IA et de substitution sont systématiquement validés contre des solveurs déterministes. Le maillage de substitution garantit une exactitude infaillible, de la fondation à la superstructure.",
    progress: 95,
    metrics: ["PINN", "FEA-VERIFIED"],
    image: "/visuel/structure-03.jpg",
  },
];

function SocialIcon({ name }: { name: "linkedin" | "youtube" | "x" }) {
  if (name === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.555 20.452h3.564V9H3.555v11.452z" />
      </svg>
    );
  }

  if (name === "youtube") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="currentColor">
        <path d="M23.498 6.186a2.994 2.994 0 0 0-2.107-2.118C19.523 3.5 12 3.5 12 3.5s-7.523 0-9.391.568A2.994 2.994 0 0 0 .502 6.186C0 8.056 0 12 0 12s0 3.944.502 5.814a2.994 2.994 0 0 0 2.107 2.118C4.477 20.5 12 20.5 12 20.5s7.523 0 9.391-.568a2.994 2.994 0 0 0 2.107-2.118C24 15.944 24 12 24 12s0-3.944-.502-5.814z" />
        <path d="m9.6 15.5 6.3-3.5-6.3-3.5v7z" fill="#000" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="currentColor">
      <path d="M18.901 1.153h3.68L14.54 10.83 24 22.847h-7.406l-5.8-7.585-6.63 7.585H.482l8.59-9.782L0 1.153h7.594l5.24 6.932 6.067-6.932zm-1.294 19.58h2.039L6.482 3.153h-2.19l13.315 17.58z" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white">

      {/* ── CHANTIER 2 — SOUS-NAVIGATION STICKY ── */}
      <ProductTabs />

      {/* ── HERO ── */}
      <section id="hero" className="relative min-h-screen flex items-center overflow-hidden bg-black">
        <HeroCarousel images={heroImages} />
        <div className="relative z-10 max-w-[1280px] mx-auto px-8 md:px-12 w-full pt-32 pb-20 md:pt-48 md:pb-40">
          <FadeIn>
            <p className="font-mono text-[9px] md:text-[10px] tracking-[0.4em] text-cyan uppercase mb-6">
              Système d&apos;exploitation géotechnique et structurel
            </p>
            <h1 className="text-6xl md:text-8xl lg:text-[120px] font-medium tracking-tighter leading-[0.88] text-white max-w-6xl text-balance">
              Déployer l&apos;<span className="text-cyan">Intelligence</span> Physique.
            </h1>
          </FadeIn>
          <FadeIn delay={0.3}>
            <div className="pt-12 mt-8 border-t border-white/10 max-w-2xl">
              <p className="text-base md:text-lg text-[#777] leading-relaxed">
                IntrepidCore fusionne l&apos;analyse par éléments finis et les réseaux de neurones
                informés par la physique. Un écosystème déterministe pour sécuriser la modélisation
                hydraulique, l&apos;intelligence spatiale et l&apos;ingénierie civile complexe sur le continent.
              </p>
            </div>
          </FadeIn>
        </div>

      </section>

      <ScientificTicker />

      {/* ── HORIZONTAL SCROLL-JACKING ── */}
      <div id="products">
        <StickyReveal products={productsData} />
      </div>

      {/* ── STANDARD ICES ── */}
      <div id="standards">
        <HorizontalScrollCarousel
          title="Le Standard ICES"
          subtitle="Piliers du Standard"
          items={standardsData}
        />
      </div>

      {/* ── DOCTRINES OPÉRATIONNELLES ── */}
      <section id="doctrines" className="py-28 md:py-40 px-8 md:px-12 bg-black text-white">
        <div className="max-w-[1280px] mx-auto">
          <FadeIn>
            <p className="font-mono text-[9px] tracking-[0.35em] text-[#444] uppercase mb-4">
              / Axiomes de l&apos;Architecture
            </p>
            <h2 className="text-4xl md:text-6xl font-medium tracking-tight mb-4">
              Doctrines Opérationnelles
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-0 border-t border-[#1a1a1a] mt-10">
            {[
              {
                img: "/visuel/terrain-vierge.jpg",
                tag: "/ ARCHITECTURE",
                tagColor: "text-cyan",
                title: "Solveur Double",
                text: "Un noyau déterministe (Hardy-Cross, Eurocode 2) couplé à un moteur stochastique par ensembles Monte Carlo, réduits par sélection de Wasserstein et arbitrés par NSGA-II. Chaque résultat probabiliste reste retraçable à un calcul déterministe de référence.",
                border: "",
              },
              {
                img: "/visuel/equipe-mission.jpg",
                tag: "/ TRAÇABILITÉ",
                tagColor: "text-atlas",
                title: "Dossier Vérifiable",
                text: "Chaque calcul conserve ses formules, ses normes appliquées et ses hypothèses d'entrée. Le format Fascicule 71 restitue les résultats stochastiques en langage normatif déterministe, lisible par les organismes de contrôle.",
                border: "md:border-l md:border-[#1a1a1a]",
              },
              {
                img: "/visuel/ingenieur-terrain.jpg",
                tag: "/ DONNÉES",
                tagColor: "text-ignis",
                title: "Ancrage Terrain",
                text: "573 sondages géoréférencés et 29 407 mailles prédictives remplacent les hypothèses génériques par des paramètres géotechniques mesurés en Afrique de l'Ouest. Les essais normatifs restent requis pour la validation finale des ouvrages.",
                border: "md:border-l md:border-[#1a1a1a]",
              },
            ].map((d, i) => (
              <FadeIn key={d.title} delay={i * 0.1} className={`py-12 ${i > 0 ? d.border : ""} ${i > 0 ? "md:pl-10" : ""}`}>
                <div className="relative h-40 mb-8 overflow-hidden border border-[#282828] bg-[#0a0a0a]">
                  <Image src={d.img} alt="" fill className="object-cover opacity-20 grayscale" />
                </div>
                <p className={`font-mono text-[9px] tracking-[0.3em] uppercase mb-4 ${d.tagColor}`}>{d.tag}</p>
                <h3 className="text-base font-medium mb-3 text-white">{d.title}</h3>
                <p className="text-sm leading-relaxed text-[#555]">{d.text}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── TÉMOIGNAGES ── */}
      <TestimonialsCarousel />

      {/* ── CTA ── */}
      <section id="demo" className="py-32 md:py-48 px-8 md:px-12 bg-black text-white border-t border-[#111]">
        <div className="max-w-[1280px] mx-auto text-center">
          <FadeIn>
            <p className="font-mono text-[9px] tracking-[0.4em] text-[#444] uppercase mb-6">
              / Demander une démonstration
            </p>
            <h2 className="text-4xl md:text-7xl font-medium tracking-tight leading-[1.05] max-w-4xl mx-auto text-balance mb-10">
              Construisons l&apos;infrastructure
              <br />
              <span className="text-[#333]">de demain.</span>
            </h2>
            <p className="text-base md:text-lg text-[#555] max-w-xl mx-auto mb-12 leading-relaxed">
              Accédez à une démonstration personnalisée de notre écosystème et évaluez l&apos;impact
              de nos solveurs sur vos projets d&apos;ingénierie civile.
            </p>
            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
              <a href="mailto:eyaoutir@gmail.com" className="font-mono text-[10px] text-[#444] tracking-[0.2em] uppercase hover:text-white transition-colors">
                Nous contacter →
              </a>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── MEGA-FOOTER ── */}
      <footer className="bg-black text-white border-t border-[#111]">
        <div className="max-w-[1280px] mx-auto px-8 md:px-12 pt-14 pb-8 border-b border-[#111]">
          <div className="flex flex-wrap gap-3">
            {[
              { label: "LinkedIn", name: "linkedin" as const },
              { label: "YouTube", name: "youtube" as const },
              { label: "X", name: "x" as const },
            ].map((item) => (
              <a
                key={item.name}
                href="#"
                aria-label={item.label}
                title={item.label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#252525] text-[#777] transition-colors hover:border-[#555] hover:text-white"
              >
                <SocialIcon name={item.name} />
              </a>
            ))}
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto px-8 md:px-12 py-14">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-10 pb-14 border-b border-[#111]">
            <div className="col-span-2 md:col-span-3 lg:col-span-1">
              <img src="/logos/logo-mark.svg" alt="intrepidcore" className="h-8 w-auto mb-6 brightness-0 invert opacity-40" />
              <p className="text-sm text-[#444] leading-relaxed max-w-[200px]">
                Moteur de calcul scientifique pour l&apos;ingénierie des infrastructures africaines.
              </p>
              <p className="font-mono text-[9px] text-[#2a2a2a] tracking-[0.2em] uppercase mt-4">Lomé, Togo</p>
            </div>
            {[
              { title: "Plateformes", color: "text-cyan", links: [{ l: "LCPI v0.1", h: "/produits/lcpi" }, { l: "Atlas v0.2", h: "/produits/atlas" }, { l: "IgnisCore v0.3", h: "/produits/igniscore" }] },
              { title: "Secteurs", color: "text-atlas", links: [{ l: "Génie Hydraulique", h: "#" }, { l: "Géotechnique", h: "#" }, { l: "Valorisation Biomasse", h: "#" }, { l: "Réseaux Incendie", h: "#" }, { l: "Fondations", h: "#" }] },
              { title: "Technologies", color: "text-ignis", links: [{ l: "Modélisation FEA", h: "#" }, { l: "Réseaux PINN", h: "#" }, { l: "Krigeage KED/RK", h: "#" }, { l: "Moteur BioCore", h: "#" }, { l: "Ed25519 + SHA3-256", h: "#" }] },
              { title: "Standards", color: "text-[#555]", links: [{ l: "BAEL 91", h: "#" }, { l: "Eurocodes", h: "#" }, { l: "EPS-001", h: "#" }, { l: "Conformité Sismique", h: "#" }, { l: "Standard ICES", h: "/produits/ices" }] },
              { title: "Ressources", color: "text-[#555]", links: [{ l: "Documentation", h: "#" }, { l: "Paper Atlas", h: "#" }, { l: "À propos", h: "#" }, { l: "Contact", h: "mailto:eyaoutir@gmail.com" }, { l: "Mentions légales", h: "/mentions-legales" }, { l: "Politique de confidentialité", h: "/politique-confidentialite" }] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className={`font-mono text-[9px] tracking-[0.3em] uppercase mb-6 ${col.color}`}>{col.title}</h4>
                <ul className="space-y-3.5 text-sm text-[#444]">
                  {col.links.map((link) => (
                    <li key={link.l}>
                      {link.h.startsWith("mailto:") ? (
                        <a href={link.h} className="hover:text-white transition-colors">{link.l}</a>
                      ) : (
                        <Link href={link.h} className="hover:text-white transition-colors">{link.l}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center pt-8 gap-4">
            <p className="font-mono text-[9px] text-[#2a2a2a] uppercase tracking-[0.2em]">
              &copy; {new Date().getFullYear()} IntrepidCore Technologies — Lomé, Togo
            </p>
            <div className="flex flex-wrap gap-5 font-mono text-[9px] text-[#2a2a2a] uppercase tracking-[0.2em]">
              {[
                { label: "Mentions légales", href: "/mentions-legales" },
                { label: "Politique de confidentialité", href: "/politique-confidentialite" },
                { label: "Contact", href: "mailto:eyaoutir@gmail.com" },
              ].map((item) => (
                item.href.startsWith("mailto:") ? (
                  <a key={item.label} href={item.href} className="hover:text-white transition-colors">{item.label}</a>
                ) : (
                  <Link key={item.label} href={item.href} className="hover:text-white transition-colors">{item.label}</Link>
                )
              ))}
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
