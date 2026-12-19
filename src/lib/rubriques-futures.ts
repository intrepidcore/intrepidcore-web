import { APERCU, champ, champParmi, date, lireDossier, type Contenu } from "@/lib/contenu";
import { PRODUITS, type Produit } from "@/lib/produits";

/**
 * Rubriques prêtes mais fermées : chacune s'ouvre seule (adresse, menu, pied de
 * page, plan du site) quand son premier contenu réel est publié. D'ici là,
 * l'adresse répond « page introuvable » : aucune page vide n'est en ligne.
 */
export type EtudeDeCas = { slug: string; titre: string; resume: string; date: string; produit: Produit; lieu: string; metier: string; contenu: Contenu };

export const ETUDES: EtudeDeCas[] = lireDossier("etudes-de-cas")
  .map((c) => {
    // Sans accord écrit des personnes concernées, une étude de cas ne se publie pas.
    champ(c, "accord");
    return { slug: c.slug, titre: champ(c, "titre"), resume: champ(c, "resume"), date: date(c, "date"), produit: champParmi(c, "produit", PRODUITS), lieu: champ(c, "lieu"), metier: champ(c, "metier"), contenu: c };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export type Poste = { slug: string; titre: string; resume: string; cloture: string; lieu: string; contrat: string; candidature: string; contenu: Contenu };

const aujourdhui = new Date().toISOString().slice(0, 10);

export const POSTES: Poste[] = lireDossier("carrieres")
  .map((c) => ({ slug: c.slug, titre: champ(c, "titre"), resume: champ(c, "resume"), cloture: date(c, "cloture"), lieu: champ(c, "lieu"), contrat: champ(c, "contrat"), candidature: champ(c, "candidature"), contenu: c }))
  .filter((p) => p.cloture >= aujourdhui);

export const FORMATS_EVENEMENT = ["Démonstration", "Session pédagogique", "Conférence", "Webinaire", "Présentation de version"] as const;

export type Evenement = { slug: string; titre: string; resume: string; date: string; heure: string; format: (typeof FORMATS_EVENEMENT)[number]; produit: Produit; inscription: string; contenu: Contenu };

export const EVENEMENTS: Evenement[] = lireDossier("evenements")
  .map((c) => ({ slug: c.slug, titre: champ(c, "titre"), resume: champ(c, "resume"), date: date(c, "date"), heure: champ(c, "heure"), format: champParmi(c, "format", FORMATS_EVENEMENT), produit: champParmi(c, "produit", PRODUITS), inscription: champ(c, "inscription"), contenu: c }))
  .sort((a, b) => a.date.localeCompare(b.date));

/** Solutions par métier : une seule page, une section par profil. Textes à relire avant d'ouvrir. */
const SOLUTIONS_PUBLIEES = false;
export const SOLUTIONS_OUVERTES = SOLUTIONS_PUBLIEES || APERCU;

export const SOLUTIONS: { id: string; nom: string; besoin: string; reponses: { texte: string; href: string; lien: string }[]; limite: string }[] = [
  {
    id: "bureaux-d-etudes",
    nom: "Bureaux d'études",
    besoin: "Produire une note de calcul que le contrôleur peut suivre, et la défendre chiffres en main.",
    reponses: [
      { texte: "Les trois modules couvrent l'eau potable, les structures et l'assainissement dans le même environnement.", href: "/produits/lcpi", lien: "Voir LCPI" },
      { texte: "Un sceau montre que la note n'a pas changé depuis sa signature.", href: "/produits/ices", lien: "Voir ICES" },
    ],
    limite: "Pendant la bêta, LCPI ne doit pas être le seul moyen de vérification d'un ouvrage réel.",
  },
  {
    id: "ingenieurs-independants",
    nom: "Ingénieurs indépendants",
    besoin: "Disposer d'un outil complet sur un seul poste, y compris sans connexion.",
    reponses: [
      { texte: "LCPI calcule en local et enregistre chaque projet dans un fichier sur votre disque.", href: "/documentation/ouvrir-un-projet", lien: "Lire la documentation" },
      { texte: "L'offre Starter permet d'évaluer le logiciel avant toute dépense.", href: "/tarifs", lien: "Voir les offres" },
    ],
    limite: "Aucun paiement n'est accepté pour le moment : les offres payantes ouvriront avec la société.",
  },
  {
    id: "enseignement",
    nom: "Établissements d'enseignement",
    besoin: "Faire comprendre un calcul, pas seulement faire cliquer.",
    reponses: [
      { texte: "Les tutoriels partent de fichiers publics que chaque étudiant peut rejouer.", href: "/university", lien: "Ouvrir IntrepidCore University" },
      { texte: "Une collaboration se construit avec l'équipe pédagogique.", href: "/partenaires#enseignement", lien: "Voir les pistes" },
    ],
    limite: "IntrepidCore University ne délivre pas de diplôme.",
  },
  {
    id: "laboratoires",
    nom: "Laboratoires",
    besoin: "Comparer une méthode à des références publiques, avec une tolérance fixée d'avance.",
    reponses: [
      { texte: "Nos protocoles, nos écarts et nos échecs sont publiés.", href: "/publications", lien: "Lire les publications" },
      { texte: "Nous cherchons des équipes pour refaire nos mesures sur une autre machine.", href: "/partenaires/devenir-partenaire?type=recherche", lien: "Proposer une reproduction" },
    ],
    limite: "Aucune de nos capacités n'est encore approuvée : il manque justement cette reproduction.",
  },
  {
    id: "services-publics",
    nom: "Services techniques et organismes publics",
    besoin: "Recevoir un dossier et savoir s'il est intact, sans acheter le logiciel qui l'a produit.",
    reponses: [
      { texte: "Le vérificateur ICES est gratuit, public, et fonctionne hors ligne.", href: "/university/verifier-un-premier-sceau-ices", lien: "Suivre le tutoriel" },
    ],
    limite: "Un sceau n'est ni un contrôle technique ni une garantie de justesse.",
  },
];
