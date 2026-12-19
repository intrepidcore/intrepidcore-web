import { ETUDES, EVENEMENTS, POSTES, SOLUTIONS_OUVERTES } from "@/lib/rubriques-futures";
import { NAV, type NavGroup, type NavLink } from "@/lib/site";

/** Rubriques fermées tant qu'elles n'ont pas de contenu réel : elles rejoignent seules leur groupe. */
const FUTURES: { groupe: string; ouvert: boolean; lien: NavLink }[] = [
  { groupe: "ressources", ouvert: ETUDES.length > 0, lien: { label: "Études de cas", href: "/etudes-de-cas", note: "Projets réels, avec leurs limites" } },
  { groupe: "ressources", ouvert: EVENEMENTS.length > 0, lien: { label: "Événements", href: "/evenements", note: "Démonstrations et webinaires" } },
  { groupe: "plateformes", ouvert: SOLUTIONS_OUVERTES, lien: { label: "Solutions par métier", href: "/solutions", note: "Ce que chacun y trouve" } },
  { groupe: "entreprise", ouvert: POSTES.length > 0, lien: { label: "Carrières", href: "/carrieres", note: "Postes ouverts" } },
];

/** Navigation complète, calculée à la compilation. */
export const NAVIGATION: NavGroup[] = NAV.map((g) => ({
  ...g,
  links: [...g.links, ...FUTURES.filter((f) => f.ouvert && f.groupe === g.id).map((f) => f.lien)],
}));

export const PAGES_FUTURES_OUVERTES = FUTURES.filter((f) => f.ouvert).map((f) => f.lien.href);
