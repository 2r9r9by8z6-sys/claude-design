// Modèles d'usines — données exploitables en front-end.
// Chaque usine = un bâtiment détouré (fond transparent) + métadonnées.
// `scale` harmonise les tailles entre les bâtiments.

export const USINES = [
  {
    id: "prospection",
    name: "Usine Prospection",
    status: "ACTIF",
    accent: "#27E36B",
    model: "prospect-v3.2",
    image: "/buildings/prospection-sprite.webp",
    scale: 0.92,
  },
  {
    id: "analyse-site",
    name: "Usine Analyse Site",
    status: "ACTIF",
    accent: "#2D9BFF",
    model: "analyse-site-v2.1",
    image: "/buildings/analyse-site-sprite.webp",
    scale: 1.0,
  },
  {
    id: "scoring",
    name: "Usine Scoring",
    status: "ACTIF",
    accent: "#00FF66",
    model: "scoring-v3.0",
    image: "/buildings/scoring-sprite.webp",
    scale: 0.98,
  },
  {
    id: "follow-up",
    name: "Usine Follow-up",
    status: "ACTIF",
    accent: "#00E5FF",
    model: "followup-v2.4",
    image: "/buildings/follow-up-sprite.webp",
    scale: 1.04,
  },
  {
    id: "validation",
    name: "Poste Validation",
    status: "EN ATTENTE",
    accent: "#FFB300",
    model: "validation-v1",
    image: "/buildings/validation-sprite.webp",
    scale: 1.0,
  },
];
