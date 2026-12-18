"use client";

import { BASIN, BEAM, BEAM_MAX, BEAM_MOMENT, fr, NETWORK_PRESSURES, NETWORK_STEPS, NODES, ROUTING_HMAX, ROUTING_PEAK_OUT } from "@/lib/demo-calc";
import { ScrollStory, type StoryStep } from "./ScrollStory";
import { AepScene } from "./scenes/AepScene";
import { SewerScene } from "./scenes/SewerScene";
import { StructureScene } from "./scenes/StructureScene";

const totalDemand = Object.values(NODES).reduce((s, n) => s + n.demand, 0) / 3.6;
const pMin = Object.entries(NETWORK_PRESSURES).sort((a, b) => a[1] - b[1])[0];

const AEP_STEPS: StoryStep[] = [
  { at: 0, titre: "Le réseau", texte: "Deux boucles, sept nœuds, huit conduites : la topologie du réseau public d'Alperovits et Shamir, avec les cotes de terrain de chaque nœud." },
  { at: 0.18, titre: "Le réservoir et les demandes", texte: `Le réservoir fixe la charge à 210 m. Chaque nœud prélève son débit : ${fr(totalDemand, 0)} L/s au total.` },
  {
    at: 0.3,
    titre: "Les itérations",
    texte: "Le calcul corrige les débits boucle par boucle. Chaque cran de défilement parcourt une itération réelle, jusqu'à passer sous un millimètre de déséquilibre.",
  },
  { at: 0.64, titre: "Les pressions", texte: "Les charges se propagent depuis le réservoir. La couleur de chaque nœud donne sa pression de service, en mètres de colonne d'eau." },
  {
    at: 0.82,
    titre: "Le bilan",
    texte: `${NETWORK_STEPS.length - 1} itérations, une pression minimale de ${fr(pMin[1], 1)} m au nœud ${pMin[0]}. Dans LCPI, la méthode du gradient global tient ce rôle, comparée à EPANET sur des réseaux publics.`,
  },
];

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

const SEWER_STEPS: StoryStep[] = [
  { at: 0, titre: "Le bassin versant", texte: "Un quartier : toitures et chaussées imperméables renvoient presque toute la pluie vers le réseau." },
  { at: 0.16, titre: "La pluie et le ruissellement", texte: "L'averse commence. L'eau ruisselle sur les surfaces et rejoint les descentes et les avaloirs." },
  { at: 0.3, titre: "Le réseau enterré", texte: "Sous la chaussée : branchements, regards de visite, collecteur en pente, jusqu'au bassin de rétention." },
  { at: 0.46, titre: "Le laminage", texte: `Pendant ${BASIN.tEnd} minutes, le collecteur se charge et le bassin monte. Un orifice de 30 cm limite le débit rejeté.` },
  {
    at: 0.86,
    titre: "L'écrêtement",
    texte: `La pointe passe de ${fr(BASIN.Qp, 2)} à ${fr(ROUTING_PEAK_OUT.qout, 2)} m³/s, avec ${fr(ROUTING_HMAX, 2)} m d'eau dans le bassin au plus haut.`,
  },
];

export function AepStory() {
  return <ScrollStory label="Récit animé : le calcul d'un réseau d'eau potable" steps={AEP_STEPS} scene={(p, o) => <AepScene progress={p} narrow={o.narrow} />} />;
}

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

export function SewerStory() {
  return <ScrollStory label="Récit animé : un bassin de rétention pendant un orage" steps={SEWER_STEPS} scene={(p, o) => <SewerScene progress={p} narrow={o.narrow} />} />;
}
