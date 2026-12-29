import type { Metadata } from "next";
import { SubNav } from "@/components/ui/SubNav";
import { PageIntro, SectionHead, Status, TextLink } from "@/components/ui/primitives";
import { EXTERNAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Qualité et vérification des calculs",
  description:
    "Comment IntrepidCore construit et vérifie ses logiciels de calcul : protocoles, écarts mesurés avec les logiciels de référence, limites connues.",
  alternates: { canonical: "/confiance" },
  openGraph: { images: [{ url: "/og/confiance.png", width: 1200, height: 630, alt: "Qualité et confiance chez IntrepidCore" }] },
};

const SECTIONS = [
  { id: "methode", label: "Méthode" },
  { id: "mesures", label: "Mesures" },
  { id: "limites", label: "Limites" },
  { id: "tracabilite", label: "Traçabilité" },
  { id: "donnees", label: "Vos données" },
  { id: "versions", label: "Versions" },
  { id: "absences", label: "Ce qui manque" },
];

const ETAPES = [
  ["Écrire le protocole", "Ce que l'on mesure, contre quoi, et avec quelle tolérance. Le protocole précède le code."],
  ["Affronter trois références", "Une solution exacte, un cas publié et un logiciel reconnu."],
  ["Vérifier le juge", "Une comparaison ne compte que si le logiciel de référence a réellement calculé et que l'écart est sous la tolérance."],
  ["Publier l'écart", "La valeur, la date, et ce qui a échoué."],
  ["Faire refaire", "Une autre personne, une autre machine. C'est l'étape qui nous manque."],
];

const STATUTS: { nom: string; sens: string; ou: string }[] = [
  { nom: "Expérimentale", sens: "Elle fonctionne, sans mesure publiée.", ou: "Assainissement" },
  { nom: "Implémentée et testée", sens: "Le code et ses essais existent. La qualification reste à faire.", ou: "AEP" },
  { nom: "Qualifiée techniquement", sens: "Elle a passé les trois références, sous la tolérance écrite.", ou: "Structure, douze types d'analyse" },
  { nom: "Approuvée", sens: "Les mesures ont été refaites par une autre personne, sur une autre machine.", ou: "Aucune à ce jour" },
];

/* Chiffres repris des articles publiés ; chaque ligne renvoie à sa source et porte sa réserve. */
const MESURES: { module: string; objet: string; reference: string; resultat: string; date: string; reserve: string; href: string }[] = [
  {
    module: "Structure",
    objet: "Complexe de tours d'essai de plus de cent mètres",
    reference: "CalculiX",
    resultat: "Écart médian de 0,02 % du plus grand déplacement ; 99 % des nœuds sous 0,44 %.",
    date: "Décembre 2026",
    reserve: "Un seul poste de mesure, sous Windows.",
    href: "/publications/notre-solveur-de-structures-a-fini",
  },
  {
    module: "Structure",
    objet: "Contact d'un poteau posé sur une dalle",
    reference: "CalculiX",
    resultat: "49 997,165 N pour notre calcul, 49 997,239 N pour CalculiX.",
    date: "Décembre 2026",
    reserve: "Un cas d'essai, pas une garantie pour tous les contacts.",
    href: "/publications/notre-solveur-de-structures-a-fini",
  },
  {
    module: "Structure",
    objet: "Découpage de 162 géométries de voiles",
    reference: "Gmsh",
    resultat: "Au moins équivalent sur 151 géométries, moins bon sur 11.",
    date: "Décembre 2026",
    reserve: "Gmsh contrôle chaque maillage qui sort du domaine éprouvé.",
    href: "/publications/remplacer-un-mailleur-de-reference",
  },
  {
    module: "AEP",
    objet: "L-Town, réseau public, 289 pas de temps",
    reference: "EPANET",
    resultat: "Écart moyen de 0,96 mm, écart maximal de 2,87 mm sur la pression.",
    date: "Article du 2 décembre 2026",
    reserve: "Sur le même réseau, la localisation des fuites a échoué.",
    href: "/publications/trois-defauts-deux-reseaux-publics",
  },
  {
    module: "AEP",
    objet: "C-Town, réseau public",
    reference: "EPANET",
    resultat: "Écart moyen de 0,023 m, écart maximal de 0,272 m.",
    date: "Septembre 2026",
    reserve: "Au-dessus des 0,05 m visés. Comparaison à refaire sur le calcul actuel.",
    href: "/publications/trois-defauts-deux-reseaux-publics",
  },
];

const LIMITES: [string, string[]][] = [
  ["Structure", ["Sur une fondation en sol frottant, le calcul en éléments hexaédriques surestime la charge de ruine de 40 %.", "Le découpage de certains voiles percés reste moins bon que celui de Gmsh, qui sert alors d'arbitre."]],
  ["AEP", ["Aucune capacité n'est encore qualifiée.", "Sur le réseau L-Town, aucune des 23 fuites connues n'a été retrouvée à moins de 300 mètres."]],
  ["Assainissement", ["Le module est expérimental. Aucune mesure n'est encore publiée."]],
  ["ICES", ["Sans dépôt dans un registre daté, la date d'un sceau est celle que déclare le signataire. Aucun registre public n'est encore ouvert.", "Un sceau au format 0.1 ne protège ni la date ni le nom du projet.", "Aucun audit cryptographique indépendant n'a été réalisé."]],
];

const DONNEES = [
  ["Vos projets restent chez vous", "Un projet est un fichier enregistré sur votre disque, à l'endroit que vous choisissez."],
  ["Le calcul se fait sur votre poste", "Une connexion sert à télécharger LCPI. Le logiciel fonctionne ensuite hors ligne."],
  ["La licence se contrôle sans réseau", "Le fichier de licence est signé et vérifié sur place. À l'échéance, vos projets restent lisibles et modifiables après le délai de grâce : seule la création s'arrête."],
  ["Ce site ne vous suit pas", "Aucun outil de mesure d'audience, aucun traceur publicitaire. Les seules données reçues sont celles que vous envoyez par le formulaire de partenariat."],
];

const ABSENCES = [
  "Nous n'avons ni certification ISO, ni agrément d'un organisme de contrôle.",
  "Aucune capacité n'est approuvée : nos mesures n'ont pas encore été refaites par un tiers sur une autre machine.",
  "La qualification complète n'a pas encore abouti sur notre chaîne de tests automatique.",
  "Le programme d'installation n'est pas signé numériquement. Son empreinte permet de le contrôler.",
];

export default function ConfiancePage() {
  return (
    <>
      <PageIntro
        title="Ce que nous pouvons prouver, et ce que nous ne pouvons pas encore"
        lede="Un logiciel de calcul mérite la confiance que méritent ses vérifications. Voici les nôtres, avec leurs écarts, leurs dates et leurs manques."
      />
      <SubNav items={SECTIONS} label="Sections de la page Qualité et confiance" />

      <section id="methode" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Cinq étapes, dans cet ordre" frappe>
            <p>
              IntrepidLab met au point les méthodes et les éprouve. LCPI ne les embarque qu&apos;ensuite, avec un statut qui dit jusqu&apos;où elles ont
              été vérifiées.
            </p>
          </SectionHead>
          <ol className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">
            {ETAPES.map(([t, d], i) => (
              <li key={t} className={`border-t-2 pt-5 ${i === ETAPES.length - 1 ? "border-dashed border-ink-3" : "border-ink"}`}>
                <p className="text-small tabular-nums text-ink-3">{i + 1}</p>
                <h3 className="mt-2 text-h4 font-normal text-balance">{t}</h3>
                <p className="mt-3 text-small text-ink-2">{d}</p>
              </li>
            ))}
          </ol>

          <h3 className="mt-20 text-h3 font-light tracking-[-0.015em]">Les mots que nous employons</h3>
          <dl className="mt-6">
            {STATUTS.map((s, i) => (
              <div key={s.nom} className="grid-12 items-baseline gap-y-2 border-t border-line py-5">
                <dt className="col-span-12 sm:col-span-4">
                  <span className="flex items-center gap-4">
                    <span aria-hidden className="flex gap-1">
                      {STATUTS.map((x, j) => (
                        <span key={x.nom} className={`h-3 w-3 ${j <= i ? (i === 3 ? "border border-dashed border-ink-3" : "bg-cyan-ink") : "border border-line-strong"}`} />
                      ))}
                    </span>
                    <span className="text-body">{s.nom}</span>
                  </span>
                </dt>
                <dd className="col-span-12 text-small text-ink-2 sm:col-span-5">{s.sens}</dd>
                <dd className="col-span-12 text-small text-ink sm:col-span-3">{s.ou}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="mesures" className="on-night bg-night py-20 text-night-ink md:py-28">
        <div className="shell">
          <SectionHead title="Nos écarts avec les logiciels de référence" tone="night" frappe>
            <p>Tous ces chiffres viennent d&apos;articles publiés, datés, que vous pouvez lire en entier. La réserve fait partie du résultat.</p>
          </SectionHead>
          <ul>
            {MESURES.map((m) => (
              <li key={m.objet} className="grid-12 gap-y-4 border-t border-night-line py-8">
                <div className="col-span-12 lg:col-span-4">
                  <p className="text-caption text-night-ink-2">
                    {m.module}, comparé à {m.reference}
                  </p>
                  <h3 className="mt-2 text-h4 font-light text-balance">{m.objet}</h3>
                </div>
                <div className="col-span-12 lg:col-span-5">
                  <p className="text-body">{m.resultat}</p>
                  <p className="mt-2 text-small text-night-ink-2">
                    <span className="text-cyan">Réserve.</span> {m.reserve}
                  </p>
                </div>
                <div className="col-span-12 text-small lg:col-span-3 lg:text-right">
                  <p className="text-night-ink-2">{m.date}</p>
                  <a href={m.href} className="inline-block py-1 text-cyan underline underline-offset-4">
                    Lire l&apos;article<span className="sr-only"> : {m.objet}</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <p className="border-t border-night-line pt-6 text-small text-night-ink-2">Assainissement : aucune comparaison publiée à ce jour.</p>
        </div>
      </section>

      <section id="limites" className="py-20 md:py-28">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+5rem)]">
              <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">Les limites connues</h2>
              <p className="mt-5 max-w-[40ch] text-body text-ink-2">Nous les écrivons parce qu&apos;un ingénieur qui connaît la limite d&apos;un outil s&apos;en sert mieux que celui qui l&apos;ignore.</p>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            {LIMITES.map(([m, l]) => (
              <div key={m} className="grid gap-4 border-t border-ink py-8 sm:grid-cols-[10rem_1fr]">
                <h3 className="text-h4 font-normal">{m}</h3>
                <ul className="space-y-4">
                  {l.map((x) => (
                    <li key={x} className="text-body text-ink-2">
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="border-t border-line pt-5 text-small text-ink-2">
              LCPI est une aide au calcul. L&apos;ingénieur vérifie les résultats et reste responsable de ce qu&apos;il en fait.
            </p>
          </div>
        </div>
      </section>

      <section id="tracabilite" className="bg-paper-2 py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Savoir si un document a changé">
            <p>
              ICES est notre standard ouvert de preuve. Son vérificateur est public : un bailleur ou un contrôleur l&apos;utilise sans compte, sans
              connexion et sans nous demander la permission.
            </p>
          </SectionHead>
          <div className="grid gap-px bg-line-strong md:grid-cols-2">
            <div className="bg-paper-2 py-6 md:pr-10">
              <h3 className="text-h4 font-normal">Ce qu&apos;un sceau prouve</h3>
              <p className="mt-3 text-body text-ink-2">Le document n&apos;a pas été modifié depuis sa signature, et cette signature vient d&apos;une clé que vous avez choisi d&apos;accepter.</p>
            </div>
            <div className="bg-paper-2 py-6 md:pl-10">
              <h3 className="text-h4 font-normal">Ce qu&apos;il ne prouve pas</h3>
              <p className="mt-3 text-body text-ink-2">Que le calcul est juste. Un calcul faux, correctement scellé, reste faux. Le sceau dit qui en répond.</p>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href="/academy/verifier-un-premier-sceau-ices">Essayer vous-même en quinze minutes</TextLink>
            <TextLink href="/produits/ices">Comprendre ICES</TextLink>
            <TextLink href={EXTERNAL.icesRepo}>Dépôt public</TextLink>
          </div>
        </div>
      </section>

      <section id="donnees" className="py-20 md:py-28">
        <div className="shell">
          <SectionHead title="Vos projets et vos données" />
          <dl className="grid gap-x-12 sm:grid-cols-2">
            {DONNEES.map(([t, d]) => (
              <div key={t} className="border-t border-line-strong py-7">
                <dt className="text-h4 font-normal">{t}</dt>
                <dd className="mt-3 max-w-[52ch] text-body text-ink-2">{d}</dd>
              </div>
            ))}
          </dl>
          <TextLink href="/politique-confidentialite" className="mt-4 inline-block">
            Politique de confidentialité
          </TextLink>
        </div>
      </section>

      <section id="versions" className="border-t border-line py-20 md:py-28">
        <div className="shell grid-12 gap-y-10">
          <h2 className="col-span-12 text-h2 font-light tracking-[-0.02em] text-balance lg:col-span-5">Savoir quelle version a calculé quoi</h2>
          <div className="col-span-12 space-y-5 text-body text-ink-2 lg:col-span-6 lg:col-start-7">
            <p>Chaque changement important est daté dans la page Nouveautés, avec sa limite quand nous la connaissons. Une correction de calcul y figure comme une correction.</p>
            <p>L&apos;empreinte du programme d&apos;installation est publiée avec le fichier : elle permet de vérifier que vous installez bien ce que nous avons produit.</p>
            <div className="flex flex-wrap gap-x-8 gap-y-3 pt-2">
              <TextLink href="/nouveautes">Nouveautés</TextLink>
              <TextLink href="/documentation/installer-lcpi">Contrôler l&apos;empreinte</TextLink>
              <TextLink href="/documentation/versions-et-moteurs">Version et moteurs</TextLink>
            </div>
          </div>
        </div>
      </section>

      <section id="absences" className="bg-paper-2 py-20 md:py-28">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <h2 className="text-h2 font-light tracking-[-0.02em] text-balance">Ce que nous n&apos;avons pas encore</h2>
            <p className="mt-5 max-w-[42ch] text-body text-ink-2">Un professionnel doit pouvoir lire cette liste avant de choisir un outil.</p>
          </div>
          <ul className="col-span-12 lg:col-span-6 lg:col-start-7">
            {ABSENCES.map((a) => (
              <li key={a} className="flex gap-5 border-t border-line-strong py-5 text-body text-ink">
                <Status tone="pending">
                  <span className="sr-only">Manque</span>
                </Status>
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 md:col-span-6 lg:col-span-5">
            <h2 className="text-h3 font-light tracking-[-0.015em]">Vous avez trouvé un écart ?</h2>
            <p className="mt-3 max-w-[48ch] text-body text-ink-2">Dites-nous le cas, la valeur attendue et la valeur obtenue. C&apos;est le signalement le plus utile que nous puissions recevoir.</p>
            <TextLink href="/documentation/signaler-une-anomalie" className="mt-5 inline-block">
              Comment le signaler
            </TextLink>
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-8">
            <h2 className="text-h3 font-light tracking-[-0.015em]">Vous avez une machine et du temps ?</h2>
            <p className="mt-3 max-w-[48ch] text-body text-ink-2">Laboratoires et bureaux d&apos;études peuvent refaire nos mesures. C&apos;est ce qui sépare aujourd&apos;hui « qualifiée » de « approuvée ».</p>
            <TextLink href="/partenaires/devenir-partenaire?type=recherche" className="mt-5 inline-block">
              Proposer une reproduction
            </TextLink>
          </div>
        </div>
      </section>
    </>
  );
}
