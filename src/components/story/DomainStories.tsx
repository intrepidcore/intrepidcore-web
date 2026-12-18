"use client";

import { BEAM, BEAM_MAX, BEAM_MOMENT, fr } from "@/lib/demo-calc";
import { ScrollStory, type StoryStep } from "./ScrollStory";
import { MELODE_AT, MelodeScene } from "./scenes/MelodeScene";
import { DRAIN_AT, DrainageScene } from "./scenes/DrainageScene";
import { DECALAGE, DEVERSOIR, HMAX, PEAK_IN, PEAK_OUT_B, VOLUME_DEBORDE, VOLUME_STOCKE, pipeFlows } from "@/lib/drainage";
import { DISTRIBUTION, MELODE, NB_CONDUITES, NB_FERMEES, PMAX_POINTE, PMIN_POINTE, VMAX_POINTE } from "@/lib/melode";
import { StructureScene } from "./scenes/StructureScene";


const STRUCTURE_STEPS: StoryStep[] = [
  { at: 0, titre: "Le modèle", texte: "Deux travées de 6 m, deux niveaux de 3,5 m : les poteaux, puis les poutres, prennent place." },
  { at: 0.2, titre: "Le maillage", texte: "Chaque barre est découpée en quatre éléments. Les équations se posent sur ces nœuds et ces éléments." },
  { at: 0.36, titre: "Les charges", texte: "Charges permanentes, charges d'exploitation, puis action latérale du vent sur la façade." },
  { at: 0.52, titre: "Une poutre isolée", texte: `La caméra s'approche d'une poutre de ${fr(BEAM.L, 0)} m. Pour l'illustration, elle est extraite du portique et calculée sur deux appuis simples.` },
  { at: 0.68, titre: "La déformée", texte: `Sous 25 kN/m, la poutre fléchit selon sa déformée élastique exacte. La couleur suit la flèche, de 0 à ${fr(BEAM_MAX * 1000, 2)} mm.` },
  {
    at: 0.86,
    titre: "Le résultat",
    texte: `Flèche maximale de ${fr(BEAM_MAX * 1000, 2)} mm et moment maximal de ${fr(BEAM_MOMENT / 1000, 1)} kN·m. Modéliser, calculer, puis vérifier contre une limite.`,
  },
];

export function StructureStory() {
  return (
    <ScrollStory
      label="Récit animé : modéliser, calculer et vérifier une structure"
      steps={STRUCTURE_STEPS}
      sceneSide="left"
      scene={(p, o) => <StructureScene progress={p} narrow={o.narrow} />}
    />
  );
}


const M = MELODE_AT;
const MELODE_STEPS: StoryStep[] = [
  {
    at: M.trace,
    titre: "Un réseau réel, tracé depuis son fichier",
    texte: `Le réseau de Melode, ville fictive de notre formation, tel que le décrit son fichier EPANET : ${NB_CONDUITES} conduites, ${fr(MELODE.longueurKm, 1)} km. Il se dessine dans l'ordre où l'eau atteint chaque conduite depuis le forage.`,
  },
  {
    at: M.production,
    titre: "La production",
    texte: "Le forage F1 alimente la station de traitement, puis la bâche T1. Les reprises SP1 et SP2 refoulent vers la ville, que le réservoir T2, à 176 m, équilibre depuis le point haut.",
  },
  {
    at: M.diametres,
    titre: "Les diamètres",
    texte: `L'épaisseur suit le diamètre, de DN 80 en distribution à DN 300 sur l'adduction. ${NB_FERMEES} conduites sont fermées, en pointillés : neuf séparent les zones de pression, la dixième contourne la filtration.`,
  },
  {
    at: M.pointe,
    titre: "La pointe de 7 heures",
    texte: `Débits et vitesses calculés par EPANET 2.2 sur le modèle complet, à la pointe du matin. Le trait blanc glisse dans le sens de l'écoulement. Vitesse la plus forte : ${fr(VMAX_POINTE, 2)} m/s.`,
  },
  {
    at: M.zone,
    titre: "La zone basse, en gros plan",
    texte: `Un stabilisateur aval protège la zone basse. La couleur des nœuds donne la pression à 7 h : la plus faible est de ${fr(PMIN_POINTE.pp, 1)} m, au nœud ${PMIN_POINTE.id}.`,
  },
  {
    at: M.bilan,
    titre: "Le bilan",
    texte: `${DISTRIBUTION.length} nœuds desservis, de ${fr(PMIN_POINTE.pp, 1)} à ${fr(PMAX_POINTE.pp, 1)} m de pression à la pointe. Ces valeurs sont celles d'une simulation EPANET ; elles ne décrivent pas un réseau en service.`,
  },
];

export function MelodeStory() {
  return (
    <ScrollStory
      label="Récit animé : le réseau d'eau potable de Melode, de la topologie à la simulation"
      steps={MELODE_STEPS}
      vhPerStep={95}
      reducedAt={0.55}
      scene={(p, o) => <MelodeScene progress={p} narrow={o.narrow} />}
    />
  );
}

const D = DRAIN_AT;
const pointeAval = pipeFlows(30, "B").c3;
const DRAIN_STEPS: StoryStep[] = [
  { at: D.ville, titre: "Un quartier, deux sous-bassins", texte: "Toitures et chaussées renvoient la pluie vers les rues. Les limites des deux sous-bassins versants et le sens du ruissellement apparaissent." },
  {
    at: D.plongee,
    titre: "Sous la chaussée",
    texte: "Le sol devient transparent : regards, branchements des avaloirs, collecteur principal DN 1000 et branchement DN 500. La caméra suit l'écoulement le long du collecteur.",
  },
  {
    at: D.regard,
    titre: "Dans le regard de jonction",
    texte: "Coupe du regard où le branchement rejoint le collecteur. Hauteurs d'eau et vitesses sont calculées par la formule de Manning-Strickler, pour le débit de l'instant.",
  },
  {
    at: D.simulation,
    titre: "L'orage monte",
    texte: `Le débit entrant croît jusqu'à ${fr(PEAK_IN.q, 1)} m³/s. À la pointe, le collecteur aval est rempli à ${fr(pointeAval.fill * 100, 0)} % : l'écoulement reste à surface libre, sans mise en charge.`,
  },
  {
    at: D.ouvrage,
    titre: "L'ouvrage de régulation",
    texte: `Chambre d'arrivée, mur de tranquillisation, volume de stockage, orifice de 30 cm, déversoir de sécurité. L'eau monte à ${fr(HMAX, 2)} m : le déversoir, à ${fr(DEVERSOIR, 0)} m, n'est pas sollicité.`,
  },
  {
    at: D.comparaison,
    titre: "Deux scénarios, un même orage",
    texte: `Sans ouvrage, la conduite de restitution DN 600 se met en charge et déborde d'environ ${fr(VOLUME_DEBORDE, 0)} m³. Avec l'ouvrage, la pointe passe de ${fr(PEAK_IN.q, 1)} à ${fr(PEAK_OUT_B.qout, 2)} m³/s, ${DECALAGE} minutes plus tard, et ${fr(VOLUME_STOCKE, 0)} m³ sont stockés.`,
  },
  {
    at: D.retour,
    titre: "Le système entier",
    texte: "Bassin versant, collecteurs, ouvrage, exutoire. Chaque valeur de ce récit vient d'un calcul ; la géométrie du quartier est illustrative.",
  },
];

export function DrainageStory() {
  return (
    <ScrollStory
      label="Récit animé : anatomie d'un réseau pluvial urbain, de la surface à l'ouvrage de régulation"
      steps={DRAIN_STEPS}
      vhPerStep={95}
      reducedAt={0.6}
      scene={(p, o) => <DrainageScene progress={p} narrow={o.narrow} />}
    />
  );
}
