# NEXUS // Centre de Commande — PRD

## Problème initial
"transforme ces images en code exploitable dans une front end" — L'utilisateur a fourni 5 visuels isométriques sci-fi de bâtiments/usines (Poste Validation, Usine Follow-up, Usine Scoring, Usine Prospection, Usine Analyse Site) avec un statut. Objectif : les transformer en composants front-end propres, réutilisables, cliquables, intégrés sur une carte isométrique (dashboard de supervision style jeu vidéo, pas un jeu idle).

## Choix utilisateur
- Dashboard interactif (pas un jeu), chaque usine = module/service à surveiller.
- Usines cliquables → panneau de détails à droite (nom, statut, progression, logs, actions).
- 100% local / mock data, **pas de backend** pour l'instant.
- Carte isométrique avec bâtiments posés sur un terrain, reliés par câbles néon.
- Interface en **français**.

## Architecture
- **Frontend uniquement** : React (CRA + craco), Tailwind, sonner (toasts), lucide-react.
- Données mock dans `src/data/factories.js` (5 usines : positions, accent, statut, progress, metrics, logs, actions + connexions pipeline).
- Composants : `TopBar`, `IsoMap` (pan + zoom), `Building` (sprite + plaque), `Cables` (SVG néon animé), `DetailPanel` (+ état vide).
- Sprites : visuels de l'utilisateur recadrés (bandeaux retirés) → `public/buildings/*-sprite.webp`.
- Patch `craco.config.js` : compat webpack-dev-server v5 (conversion `onAfterSetupMiddleware`/`https`).

## Implémenté (2026-06-21)
- Carte isométrique sombre (grille, vignette, scanlines) avec 5 bâtiments reliés par câbles néon animés (flux de données).
- Sélection au clic → panneau de détails (nom, rôle, badge statut ACTIF/EN ATTENTE, barre de progression, métriques, journal terminal, boutons d'action avec toast).
- Pan (glisser) + zoom (boutons + molette) + reset vue.
- Statut "EN ATTENTE" (ambre) pour Poste Validation, "ACTIF" pour les autres.
- Testé via testing agent : 7/7 critères OK, aucune erreur console.

## Backlog (P0/P1/P2)
- P1 : Backend + persistance des statuts/données dynamiques (temps réel).
- P1 : Animation des câbles selon le flux réel ; états « inactif/erreur » des usines.
- P2 : Mini-map / recherche d'usine ; ajout/déplacement d'usines (mode édition).
- P2 : Graphiques (recharts) dans le panneau de détails ; export des logs.

## Prochaines actions
- Recueillir feedback utilisateur sur l'UI.
- Si validé : brancher un backend (FastAPI + Mongo) pour des données live.
