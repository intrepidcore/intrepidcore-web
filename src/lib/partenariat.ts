/** Données et règles communes au formulaire de partenariat et au serveur qui le reçoit. */
export const FORMES = [
  {
    id: "enseignement",
    nom: "Établissements d'enseignement et universités",
    court: "Établissement d'enseignement",
    texte: "Faire entrer le calcul vérifiable dans un cours, un projet d'étudiants ou un travail pratique.",
    ensemble: "Travaux pratiques, accompagnement des enseignants, tutoriels écrits avec vos équipes.",
  },
  {
    id: "bureau-etudes",
    nom: "Bureaux d'études et ingénieurs",
    court: "Bureau d'études ou ingénieur",
    texte: "Confronter LCPI à de vrais projets et dire franchement ce qui manque.",
    ensemble: "Essais sur des cas réels, études de cas publiées avec votre accord.",
  },
  {
    id: "recherche",
    nom: "Centres de recherche et laboratoires",
    court: "Centre de recherche ou laboratoire",
    texte: "Refaire nos mesures sur une autre machine, ou nous confier un cas que nous n'avons pas vu.",
    ensemble: "Reproduction indépendante, jeux d'essai, publications communes.",
  },
  {
    id: "institution",
    nom: "Institutions et organismes publics",
    court: "Institution ou organisme public",
    texte: "Recevoir des dossiers de calcul dont on peut contrôler l'intégrité, sans dépendre de leur auteur.",
    ensemble: "Essais du standard ICES sur un circuit de validation, retour sur les besoins.",
  },
  {
    id: "technologie",
    nom: "Entreprises technologiques",
    court: "Entreprise technologique",
    texte: "Relier un outil existant à LCPI ou écrire un vérificateur compatible avec ICES.",
    ensemble: "Échanges de formats, implémentations indépendantes du standard ouvert.",
  },
  {
    id: "formation",
    nom: "Organismes de formation",
    court: "Organisme de formation",
    texte: "Former des techniciens et des ingénieurs à un outil conçu près d'eux.",
    ensemble: "Parcours et exercices bâtis avec IntrepidCore University.",
  },
  {
    id: "distribution",
    nom: "Distributeurs et intégrateurs",
    court: "Distributeur ou intégrateur",
    texte: "Préparer l'accompagnement des utilisateurs dans un pays ou un métier.",
    ensemble: "Discussion ouverte dès maintenant. Aucune vente n'a lieu avant l'ouverture commerciale.",
  },
] as const;

export type FormeId = (typeof FORMES)[number]["id"];

export const DOMAINES = [
  { id: "aep", nom: "Eau potable" },
  { id: "structure", nom: "Structures" },
  { id: "assainissement", nom: "Assainissement" },
  { id: "ices", nom: "Preuve de calcul (ICES)" },
  { id: "pedagogie", nom: "Formation et pédagogie" },
  { id: "recherche", nom: "Recherche et validation" },
  { id: "autre", nom: "Autre domaine" },
] as const;

/** Version du texte de consentement : à changer dès que ce texte change. */
export const CONSENTEMENT = {
  version: "2026-12-19",
  texte:
    "J'accepte qu'IntrepidCore enregistre ces informations pour étudier ma proposition et me répondre. Elles ne sont ni vendues, ni publiées, ni transmises à un tiers sans mon accord.",
} as const;

export const LIMITES = { nom: 80, prenom: 80, organisation: 160, fonction: 120, courriel: 160, site: 200, descriptionMin: 40, descriptionMax: 4000 } as const;

export const CHAMPS = ["prenom", "nom", "organisation", "fonction", "courriel", "site", "type", "domaine", "description"] as const;
export type Champ = (typeof CHAMPS)[number];
export type Valeurs = Record<Champ, string>;
export type Erreurs = Partial<Record<Champ | "consentement", string>>;

const net = (v: FormDataEntryValue | null) =>
  typeof v === "string"
    ? v
        .replace(/\r\n/g, "\n")
        // Aucun caractère de contrôle, sauf le retour à la ligne : rien ne peut s'injecter dans un en-tête de courriel.
        .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ")
        .trim()
    : "";

export function lireValeurs(f: FormData): Valeurs {
  const v = Object.fromEntries(CHAMPS.map((c) => [c, net(f.get(c))])) as Valeurs;
  for (const c of CHAMPS) if (c !== "description") v[c] = v[c].replace(/\s+/g, " ");
  if (v.site && !/^https?:\/\//i.test(v.site)) v.site = `https://${v.site}`;
  return v;
}

export function controler(v: Valeurs, consentement: boolean): Erreurs {
  const e: Erreurs = {};
  const requis = (c: "prenom" | "nom" | "organisation" | "fonction", quoi: string) => {
    if (!v[c]) e[c] = `Indiquez ${quoi}.`;
    else if (v[c].length > LIMITES[c]) e[c] = `${LIMITES[c]} caractères au plus.`;
  };
  requis("prenom", "votre prénom");
  requis("nom", "votre nom");
  requis("organisation", "le nom de votre organisation");
  requis("fonction", "votre fonction");
  if (!v.courriel) e.courriel = "Indiquez l'adresse à laquelle vous répondre.";
  else if (v.courriel.length > LIMITES.courriel || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(v.courriel)) e.courriel = "Cette adresse semble incomplète. Exemple : nom@organisation.tg";
  if (v.site) {
    let ok = v.site.length <= LIMITES.site;
    try {
      ok = ok && new URL(v.site).hostname.includes(".");
    } catch {
      ok = false;
    }
    if (!ok) e.site = "Cette adresse de site semble incomplète. Vous pouvez laisser ce champ vide.";
  }
  if (!FORMES.some((f) => f.id === v.type)) e.type = "Choisissez la forme la plus proche de votre idée.";
  if (!DOMAINES.some((d) => d.id === v.domaine)) e.domaine = "Choisissez un domaine.";
  if (v.description.length < LIMITES.descriptionMin) e.description = `Décrivez votre idée en ${LIMITES.descriptionMin} caractères au moins (${v.description.length} pour l'instant).`;
  else if (v.description.length > LIMITES.descriptionMax) e.description = `${LIMITES.descriptionMax} caractères au plus (${v.description.length} pour l'instant).`;
  if (!consentement) e.consentement = "Votre accord est nécessaire pour enregistrer la proposition.";
  return e;
}
