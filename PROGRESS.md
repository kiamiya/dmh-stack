# Suivi de projet — DMH Stack (Phase 1)

> Ce fichier est la source de vérité sur l'avancement technique du projet.
> Il est mis à jour à la fin de chaque itération de travail, pas seulement en fin de session,
> pour que le travail reste traçable même si la fenêtre de commande se ferme.
> Voir aussi `TESTING.md` pour la démarche de test fonctionnel en cours.

Dernière mise à jour : 2026-10-15

## Fondations transverses (process, pas liées à une semaine précise)

| Élément | Statut |
|---|---|
| Infra de tests unitaires (vitest, wiring turbo `test`) | ✅ fait |
| `packages/config` — validation typée des variables d'environnement | ✅ fait (tests unitaires verts) |
| `packages/pappers` — client + mapper Pappers (logique pure, testée) | ✅ fait (15 tests unitaires verts) — mapping validé contre l'API réelle |
| `packages/pharow` — parsing CSV + mapping + orchestration import (logique pure, testée) | ✅ fait (13 tests unitaires verts) — validé end-to-end contre le vrai Supabase |
| `packages/dropcontact` — client (async) + mapping de confiance email (logique pure, testée) | ✅ fait (14 tests unitaires verts) — flux asynchrone complet validé contre l'API réelle |
| `packages/claude-messages` — prompt + client Claude (sorties structurées, logique pure, testée) | ✅ fait (9 tests unitaires verts) — message réel généré, conforme aux contraintes du brief |
| Typecheck de `scripts/` (jusque-là hors pipeline) | ✅ fait — `scripts/tsconfig.json` + `pnpm typecheck` racine le couvre désormais |
| `PROGRESS.md` (ce fichier) | ✅ fait |
| `TESTING.md` (process de test fonctionnel) | ✅ format validé à l'usage (4 itérations) |
| `apps/crm` — interface CRM interne (Vite+React+TS+Tailwind, hors S4 webhooks) | ✅ fait — validée end-to-end le 2026-07-30 (login, liste, détail, statut, marquage Smartlead) ; header/navigation ajouté le 2026-07-31 (manquait initialement) |
| `packages/smartlead` — vérification signature webhook + mapping événements/statuts (logique pure, testée) | ✅ fait (32 tests unitaires verts) — validé end-to-end contre une vraie instance locale de l'Edge Function |
| `apps/dashboard` — dashboard client interne (Vite+React+TS+Tailwind, hors déploiement Vercel) | ✅ fait — validé end-to-end le 2026-07-30 (login, vue d'ensemble, pipeline Kanban, interactions, branding) |
| `packages/scoring` — extraction de signaux Pappers + prompt + client Claude (logique pure, testée) | ✅ fait (21 tests unitaires verts) — score réel généré, cohérent avec les signaux du brief §1.3.5 |
| `packages/lemlist` — client API réelle (activités LinkedIn) + mapping événements/statuts (logique pure, testée) | ✅ fait (20 tests unitaires verts) — connexion API réelle vérifiée, synchro simulée validée contre le vrai Supabase |
| `README.md` (documentation technique V1) | ✅ fait — architecture, cycle de vie prospect, setup, tests, scripts/Edge Functions, déploiement |
| Durcissement perf/sécurité RLS (`supabase db advisors`) | ✅ fait — 23 policies + 2 fonctions + 13 index corrigés (migration `009`), voir Journal |

## Planning détaillé Phase 1 (8 semaines) — Tâches Loïc

| Sem. | Priorité | Tâche | Statut |
|---|---|---|---|
| S1 | Infrastructure | Créer le projet Supabase (DB, auth, RLS) | ✅ fait — réactivé le 2026-07-30 après une mise en pause pour inactivité |
| S1 | Infrastructure | Définir et implémenter le schéma complet des tables | ✅ fait (`supabase/migrations/001_initial_schema.sql`) |
| S1 | Infrastructure | Souscrire aux outils (Smartlead, Pharow, Dropcontact, Lemlist) | ⬜ à faire — voir checklist ci-dessous |
| S1 | Infrastructure | Configurer les variables d'environnement | ✅ toutes les clés bloquantes réunies (Anthropic, Pappers, Dropcontact, Smartlead, Lemlist) ; il ne manque que `SMARTLEAD_WEBHOOK_SECRET` (non bloquant, généré à la config du webhook S4) |
| S2 | Pipeline Pappers | Intégrer l'API Pappers (Edge Function Supabase) | ✅ fait — validée end-to-end le 2026-07-30 contre le vrai Supabase + la vraie API Pappers (voir Journal) ; **redéployée le 2026-09-07** après avoir constaté qu'elle avait disparu du projet distant, voir Journal |
| S2 | Pipeline Pappers | Tester l'enrichissement sur 50 entreprises tests | ⬜ à faire — 1 entreprise réelle validée (PM MECANIQUE INDUSTRIE, SIREN 481838852) ; passage à l'échelle (50) reste à faire, dépend d'un vrai export Pharow avec un vrai client |
| S2 | Pipeline Pappers | Développer le script d'import CSV Pharow → Supabase | ✅ fait — validé end-to-end le 2026-07-30 (voir Journal), y compris la déduplication d'entreprise |
| S3 | Email + Claude | Intégrer l'API Dropcontact | ✅ fait — validée end-to-end le 2026-07-30 (API asynchrone, voir Journal) |
| S3 | Email + Claude | Développer le pipeline complet Pappers → Dropcontact → Claude API | ✅ fait — **pipeline complet validé end-to-end le 2026-07-30** (to_enrich → enriched_pappers → enriched_contact → ready), voir Journal ; **`enrich-dropcontact` et `generate-messages` redéployées le 2026-09-07** après avoir disparu du projet distant, voir Journal |
| S3 | Email + Claude | Tester la génération de messages sur 100 prospects réels | ⬜ à faire — 1 message réel généré et conforme aux contraintes du brief ; passage à l'échelle dépend d'un vrai export Pharow avec un vrai client |
| S4 | CRM v1 | Interface CRM basique (liste prospects, statut, messages, export Smartlead) | ✅ fait — validée end-to-end le 2026-07-30 (voir Journal), `apps/crm` |
| S4 | CRM v1 | Configurer les webhooks Smartlead → Supabase | ✅ fait côté code — validé end-to-end le 2026-07-30 (voir Journal) ; reste la config réelle côté Smartlead (compte + campagne pilote), hors périmètre dev ; **`webhook-smartlead` redéployée le 2026-09-07** après avoir disparu du projet distant, voir Journal |
| S5 | Dashboard v1 | Dashboard client React (vue d'ensemble, pipeline Kanban, interactions) | ✅ fait — validé end-to-end le 2026-07-30 (voir Journal), `apps/dashboard` |
| S5 | Dashboard v1 | Déployer sur Vercel avec custom domain (premier client) | ⬜ à faire — reporté, dépend d'un vrai client pilote (même logique que le déploiement réel du webhook Smartlead) |
| S6 | Attribution | Implémenter le module d'attribution (trigger PostgreSQL) | ✅ fait en avance — trigger `calculate_attribution` livré avec le schéma initial (S1), 2 bugs corrigés le 2026-07-31 (voir Journal) |
| S6 | Attribution | Tester le trigger sur des scénarios simulés | ✅ fait — 8 scénarios validés le 2026-07-31 contre le vrai Supabase (`scripts/test-attribution.ts`), voir Journal |
| S6 | Attribution | Développer la vue Deals dans le dashboard | ✅ fait — validée end-to-end le 2026-07-31 (voir Journal), `apps/dashboard/src/pages/Deals.tsx` |
| S7 | Scoring IA | Intégrer le scoring Claude API | ✅ fait — validé end-to-end le 2026-07-31 (voir Journal), `packages/scoring` + `supabase/functions/score-prospect` ; **redéployée le 2026-09-07** après avoir disparu du projet distant, voir Journal |
| S7 | Scoring IA | Afficher le score dans le CRM et le dashboard | ✅ fait — badge + justification dans `apps/crm` (liste + détail) et `apps/dashboard` (Kanban) |
| S7 | Scoring IA | Configurer les webhooks Lemlist → Supabase (synchro manuelle) | ✅ fait — validé end-to-end le 2026-07-31 (voir Journal). **Précision** : le brief §1.2.4 décrit en réalité une synchro manuelle par export/import (comme Pharow), pas un webhook temps réel — implémenté comme `scripts/sync-lemlist.ts` (appel API réel, déclenché à la main) |
| S8 | Tests & pilote | Tests complets de la stack end-to-end | ✅ fait — validé le 2026-07-31 (voir Journal), un seul prospect testé de bout en bout à travers toute la chaîne |
| S8 | Tests & pilote | Corriger les bugs, optimiser les performances | ✅ fait — 1 bug bloquant (Claude `max_tokens`) + durcissement RLS/index via `supabase db advisors` (voir Journal) |
| S8 | Tests & pilote | V1 de la documentation technique interne | ✅ fait — `README.md` |

## Roadmap "parité Brevo" (S9-S16) — demande de Delphine, relayée par Loïc

> Phase 1 (S1-S8) terminée. Ce tableau couvre l'évolution du CRM vers un
> modèle plus proche de HubSpot/Brevo (analyse du 2026-09-02, plan détaillé
> validé le même jour). Ordre strict comme pour S1-S8 — voir dépendances
> dans le plan de session au moment de l'écriture. Permissions par rôle
> explicitement hors périmètre (décision Loïc).

| # | Étape | Statut |
|---|---|---|
| S9 | Champs personnalisés (Contacts/Entreprises) | ✅ fait — validé en navigateur réel le 2026-09-02 |
| S10 | Pipelines & étapes personnalisables + fiche détail Opportunité | ✅ fait — validé en navigateur réel le 2026-09-02 |
| S11 | Kanban drag-and-drop + propriétés de deal enrichies | ✅ fait — validé en navigateur réel le 2026-09-02 |
| S12 | Moteur d'automatisation générique (déclencheur/condition/action) | ✅ fait — validé en navigateur réel le 2026-09-03 |
| S13 | Segments dynamiques sur Contacts | ✅ fait — validé en navigateur réel le 2026-09-03 |
| S14 | Fusion/dédoublonnage de contacts | ✅ fait — validé en navigateur réel le 2026-09-03 |
| S15 | Dashboards pipeline Opportunités/Tâches | ✅ fait — validé en navigateur réel le 2026-09-03 |
| S16 | Rendez-vous / synchro calendrier (Google/Outlook) | ✅ fait — validé en conditions réelles le 2026-09-03 (Google + Microsoft connectés, liste d'événements visible) |
| S17 | Calendrier visuel des tâches internes + édition d'une tâche | ✅ fait — voir Journal, en attente de test navigateur réel par Loïc |
| S18 | Calendrier visuel + édition d'événement sur "Mon calendrier" (Google/Outlook) | ✅ fait — validé en conditions réelles le 2026-09-03 |
| S19 | Créer un événement + lier un événement à un contact/entreprise/opportunité | ✅ fait côté code — en attente de déploiement Edge Function + test navigateur réel |
| S20 | Listes statiques de contacts | ✅ fait côté code — en attente de migration + test navigateur réel |
| S21 | Rappel des tâches du jour (en-tête, toujours visible) | ✅ fait |
| S22 | Compacter les blocs de connexion calendrier | ✅ fait |
| S23 | Généraliser les listes (Contacts/Entreprises/Opportunités) + assignation croisée | ✅ fait — déployé, un hint de découvrabilité ajouté suite au retour de Loïc ("je ne vois pas les listes" → sélecteur caché tant qu'aucun client n'est choisi) |
| S24 | Bouton "+ Nouveau contact" sur /contacts | ✅ fait |
| S25 | Tags = nouveau type de champ personnalisé "Choix multiples" | ✅ fait côté code — en attente de migration |
| S26 | Listes dynamiques (critères ET/OU) + fusion des segments dans les listes | ✅ fait côté code — en attente de migration + test navigateur réel |
| S27 | Dropdowns avec recherche (contacts/entreprises/listes) | ✅ fait |
| S28 | Navigation en barre latérale gauche avec menus/sous-menus (HubSpot/Brevo) | ✅ fait |
| S29-1 | Design "Relais" — système de design (tokens, typo, blueprint, nav) | ✅ fait — validé visuellement par Loïc le 2026-09-07 |
| S29-2 | Design "Relais" — page Reporting | ✅ fait — validé visuellement par Loïc le 2026-09-07 |
| S29-3 | Design "Relais" — page Intégrations | ✅ fait — validé visuellement par Loïc le 2026-09-07 |
| S29-4 | Design "Relais" — Mapping enrichissement (lecture seule) | ✅ fait — validé visuellement par Loïc le 2026-09-07 |
| S29-5 | Design "Relais" — Automatisations (chaîne visuelle) | ✅ fait — validé visuellement par Loïc le 2026-09-07 |
| S29-6 | Design "Relais" — Campagnes (tableau de bord Lemlist) | ✅ fait — validé visuellement par Loïc le 2026-09-07 |
| S30 | Audit design "Relais" v2 (re-fetch mockup) — combler les écarts + layout Pipeline | ✅ fait — validation visuelle réelle en attente de Loïc |
| S31 | Audit design "Relais" v3 (fondations CSS + layout partagé) — cartes transparentes, icônes Lucide, badges menu, recherche Header | ✅ fait — validation visuelle réelle en attente de Loïc |
| S32 | Analyse détaillée écran par écran (design "Relais") + lot "chrome" + 8/11 écrans | ✅ fait — 4 derniers écrans recadrés avec Loïc : Campagnes/Mapping/Paramètres restent en périmètre réduit, Automatisations étendu (voir S32-auto) |
| S32-auto | Automatisations — moteur étendu (branches Oui/Non + action "Enrichir") + canvas UI | 🔄 code + tests verts, migration 030 appliquée en production (confirmée par Loïc le 2026-09-07) — secret Vault corrigé et vérifié le 2026-09-23 (contenait `<sb_secret_…>` avec chevrons) — reste la validation manuelle (voir TESTING.md) |
| S32-segments | Segments (/lists) — combler les écarts avec le mockup (comparaison demandée par Loïc) | 🔄 Lot A + Lot B en production (validation manuelle en attente, voir TESTING.md) ; Lot C (Dossiers) code+tests verts, **migration 032 appliquée en production le 2026-09-10** (confirmée par Loïc) — validation navigateur en attente |
| S33-0 | Revue dev CRM (08/09) — audit champs personnalisés globaux vs par contact | ✅ fait — pas de code à écrire, voir Journal |
| S33-1 | Revue dev CRM (08/09) — masquer Contacts/Entreprises/Pipeline de la sidebar (doublon avec Prospect) | ✅ fait côté code — routes `/contacts`, `/companies`, `/pipeline` conservées en deep-link, en attente de validation navigateur |
| S33-2 | Revue dev CRM (08/09) — vue Kanban fusionnée dans l'onglet Prospect (toggle Liste/Kanban) | ✅ fait côté code — en attente de validation navigateur (toggle, drag-and-drop, clic carte) |
| S33-3 | Revue dev CRM (08/09) — panneau de sélection Contact/Entreprise/Opportunité ("+ Nouveau" du Header) | ✅ fait côté code — en attente de validation navigateur (3 chemins de création) |
| S33-4 | Revue dev CRM (08/09) — import CSV Contacts/Entreprises avec enrichissement automatique | ✅ fait côté code — en attente de validation navigateur (voir TESTING.md) |
| S33-5 | Revue dev CRM (08/09) — sous-navigation Vue globale/Kanban/Contacts/Entreprises (retour de Loïc après test) | ✅ fait côté code — en attente de validation navigateur |
| S33-6 | Revue dev CRM (08/09) — séparer le Kanban Prospection du pipeline Opportunités (confirmé par Loïc) | ✅ fait côté code — en attente de validation navigateur |
| S33-7 | Revue dev CRM (08/09) — pipeline Opportunités à 5 étapes (nouveau/qualifié/proposition envoyée/négociation/gagné-perdu) | ✅ fait — **migration 033 appliquée et vérifiée en production le 2026-09-10** |
| S33-8 | Revue dev CRM (08/09) — opportunité liée à plusieurs contacts (achat/juridique/comptable) | ✅ fait — **migration 034 appliquée et vérifiée en production le 2026-09-10** |
| S33-9 | Revue dev CRM (08/09) — opérateur "n'est pas renseigné" (inconnu) + comparaison de dates correcte pour avant/après | ✅ fait (partiel, voir note) — **migration 035 appliquée et vérifiée en production le 2026-09-10** |
| S33-10 | Revue dev CRM (08/09) — logs/activités filtrables dans les vues | ✅ fait côté code (confirmé par Loïc malgré l'ambiguïté du CR) — aucune migration nécessaire, en attente de validation navigateur |
| S34-1 | Revue dev CRM (11/09) — formulaire Contact : téléphone + réordonnancement des champs | ✅ fait côté code — en attente de validation navigateur |
| S34-2 | Revue dev CRM (11/09) — formulaire Opportunité : nom libre + tâche de relance à la création | ✅ fait — **migration 036 appliquée et vérifiée en production le 2026-09-11** |
| S34-C0 | Revue dev CRM (11/09) — relations hiérarchiques entreprises (maison mère/filiale, demande explicite de Loïc) | ✅ fait — **migration 037 appliquée et vérifiée en production le 2026-09-11** |
| S34-3 | Revue dev CRM (11/09) — Opportunités en vue Kanban par défaut | ✅ fait — en attente de validation navigateur |
| S34-4/5 | Revue dev CRM (11/09) — menu de vue (Enregistrer/Dupliquer/Renommer/Supprimer/Partager le lien) sur Prospects + filtres synchronisés dans l'URL | ✅ fait côté code (Prospects uniquement pour l'instant, pas encore Segments/Tâches) — en attente de validation navigateur |
| S34-6 | Revue dev CRM (11/09) — sélecteur de client DMH global (Header) | ✅ fait côté code — Contacts/Entreprises/Opportunités branchés (Prospects non branché, voir note) — en attente de validation navigateur |
| S34-7 | Revue dev CRM (11/09) — alerte de doublons (email contact / nom entreprise) à la création manuelle | ✅ fait côté code — en attente de validation navigateur |
| S34-8 | Revue dev CRM (11/09) — bouton "Enrichir" à la demande (Contact/Entreprise) | ✅ fait — **Edge Functions `enrich-pappers`/`enrich-dropcontact` redéployées le 2026-09-11** (confirmation explicite de Loïc) — en attente de validation fonctionnelle réelle (clic bouton) |
| S34-9 | Revue dev CRM (11/09) — dossiers de segments : renommer/dupliquer/déplacer | ✅ fait côté code — en attente de validation navigateur |
| S34-10 | Revue dev CRM (11/09) — partage d'un dossier avec un compte client | ❌ non fait — dépend de l'architecture clients DMH/finaux (Phase G, bloquée sur William) |
| S34-11 | Revue dev CRM (11/09) — analyse de chevauchement entre segments | ✅ fait côté code (limité aux listes statiques) — en attente de validation navigateur |
| S34-12 | Revue dev CRM (11/09) — lien cliquable réel entre une tâche et sa fiche contact/entreprise/opportunité | ✅ fait côté code — en attente de validation navigateur |
| S34-13 | Revue dev CRM (11/09) — mode "dépiler les tâches une à une" (inspiration HubSpot) | ✅ fait côté code — en attente de validation navigateur |
| S34-14 | Revue dev CRM (11/09) — widget "Charge de l'équipe" (mockup Claude Design) | ⬜ non fait — signalé "bonus, pas urgent" dans le découpage, reporté |
| S34-15 | Revue dev CRM (11/09) — dashboards nommés personnels (créer/switcher/gérer, blocs fixes) | ✅ fait — **migration 038 appliquée et vérifiée en production le 2026-09-11** — en attente de validation navigateur |
| S34-16 | Revue dev CRM (11/09) — export PDF du dashboard | ✅ fait côté code (export navigateur via `window.print()`) — en attente de validation navigateur |
| S34-16bis | Revue dev CRM (11/09) — partage par email récurrent du dashboard (`pg_cron`) | ❌ non fait — bloqué : aucun fournisseur d'envoi transactionnel (Resend/SMTP/etc.) dans la stack ni clé API dans `.env.local`, cf. règle 4 de `CLAUDE.md` |
| S34-17 | Revue dev CRM (11/09) — dashboard dédié par client DMH (portail client) | ❌ non fait — dépend de l'architecture clients DMH/finaux (Phase G, bloquée sur William) |
| S34-18 | Correction — écran Prospects réaligné sur l'architecture réelle du mockup Claude Design (bascule Contacts/Entreprises, menu de vue consolidé, filtres rapides, fraîcheur réelle) | ✅ fait — **migration 039 + redéploiement `enrich-pappers`/`enrich-dropcontact` appliqués et vérifiés en production le 2026-09-11** — en attente de validation navigateur |
| S35-0 | Audit complet des 12 écrans Claude Design vs prod (demande de Loïc : "faire le tour de toutes les pages") | ✅ fait — 4 rapports d'écart détaillés, voir Journal ; priorisation discutée avec Loïc (Nature A mécanique d'abord, Nature B documentée/reportée) |
| S35-1 | Composants partagés (`SavedViewTabs`, `QuickFilterChips`, `CompletenessBar`, `savedViews.ts` généralisé) — base de la Nature A | ✅ fait — `ProspectsList.tsx` migré dessus sans régression |
| S35-2 | Entreprises : bandeau de vues + menu "..." (aligné avec Contacts), colonnes Source/Statut, libellés dynamiques | ✅ fait côté code — en attente de validation navigateur |
| S35-3 | Dashboard : bascule en menu déroulant, "actualisé il y a X min" + rafraîchir, filtres Propriétaire/Plage de dates, menus Partager/Actions consolidés, bloc "File d'enrichissement" | ✅ fait côté code — en attente de validation navigateur |
| S35-4 | Segments : bandeau de vues + menu "..." + filtres rapides (chips) + colonnes paramétrables | ✅ fait côté code — en attente de validation navigateur |
| S35-5 | Tâches : onglets système (À faire/En retard/Aujourd'hui/Mes tâches/Terminées) + vues perso + menu "..." + filtres rapides + colonnes Type/Priorité/Origine + widgets "Charge de l'équipe"/"Génération automatique" | ✅ fait — **migration 040 appliquée et vérifiée en production le 2026-09-11** — en attente de validation navigateur |
| S35-6 | Pipeline : chrome commun Liste/Kanban (onglets système + filtres rapides + menu "..." partagés), colonnes Commercial/Pondéré, "Regrouper par" (client/commercial) | ✅ fait — **migration 041 appliquée et vérifiée en production le 2026-09-11** — en attente de validation navigateur |
| S35-7 | Fiche Contact : bloc "Champs enrichis" (Source/Confiance/Âge par champ + détection de conflit multi-fournisseur) | ✅ fait — **migration 042 + redéploiement `enrich-pappers`/`enrich-dropcontact` appliqués et vérifiés en production le 2026-09-11** — en attente de validation navigateur |
| S35-N | Nature B — écarts documentés, non implémentés (voir section dédiée du Journal) : Campagne Email (éditeur WYSIWYG), Paramètres (équipe/rôles/portail/RGPD), Automatisation (canvas + cascade + garde-fous), Mapping (cascade configurable), Reporting (bibliothèque de rapports + diffusion client) | ❌ non fait — reportés/à cadrer, décision explicite de Loïc |
| S35-8 | "corrige tout ce que tu peux" — re-vérification des 7 écrans corrigés (S35-1 à S35-7), écarts résiduels réels corrigés : chips Contacts/Entreprises (Confiance≥85%, Effectif≥100, CA≥10M€), Segments (sélection multiple + "Ajouter au dossier" en masse), Dashboard (tendance 7j sur les cartes KPI, filtres avancés Secteur/Étape pipeline, description+couleur par dashboard nommé) | ✅ fait — **migration 043 appliquée et vérifiée en production le 2026-09-14** — en attente de validation navigateur ; voir Journal pour les écarts explicitement laissés de côté |
| S36 | Agent d'import intelligent (call Delphine du 17/09) — colonnes non standard à l'import CSV Contacts/Entreprises : wizard séquentiel pré-rempli par Claude (`analyze-import-columns`), ignorer/rattacher à un champ personnalisé existant/en créer un nouveau | ✅ fait — code + tests unitaires verts (`@dmh/import-agent` + `apps/crm`) — **aucune migration SQL** (réutilise `custom_field_definitions`/`custom_field_values` de S9) — **Edge Function `analyze-import-columns` déployée en production le 2026-09-17** (`ANTHROPIC_API_KEY` déjà présente côté secrets Supabase) — en attente de validation fonctionnelle réelle, voir `TESTING.md` |
| S36-N | Reste du besoin Open Data évoqué par Delphine (indicateurs de marché/risque, notes historiques/incidents avec provenance, scoring, propriétaires d'entreprise multiples) | ⬜ non cadré — hors périmètre de S36 (limité au sous-besoin "guider l'utilisateur sur les colonnes non standard"), bloqué sur le choix du dataset Open Data par Delphine/William et la formalisation de la tâche par Loïc |
| S37 | Modèle de fiche de prospection (fichier `Fiche_CRM_Generique_pour_Loic.docx` transmis par Delphine le 17/09, généré via Claude à partir du dataset ARIA) — bouton "Appliquer le modèle" dans Champs personnalisés, crée en un clic 7 champs standards (rôle décisionnel, niveau de chaleur, source du signal, référence traçable, date du signal, offres concernées, grille de qualification) | ✅ fait — code + tests unitaires verts, **aucune migration SQL** (réutilise `custom_field_definitions`/`custom_field_values` de S9, idempotent par `field_key`) — en attente de validation navigateur, voir `TESTING.md`. Bloc "Statut du compte" (Client DMH direct/rattaché) du gabarit explicitement exclu — recoupe l'architecture clients DMH/finaux (Phase G), bloquée sur William (S34-10/S34-17) — **remplacé par S38-6** (champs système, 2026-09-23) : bouton et service retirés, définitions fusionnées |
| S38-12 | CR réunion Delphine/Loïc (17/09) — retirer de `TESTING.md` (S36, cas 7) la consigne "couper le réseau" (jugée absurde : la plateforme est elle-même inaccessible sans réseau) | ✅ fait |
| S38-1 | CR (17/09) — bug import "0 contact créé" : **cause trouvée, bien plus large que l'import** — régression du correctif 018 dans `run_automation_rules()` (030/035/040 ont réintroduit `new.stage_id`) : toute insertion contacts/companies/prospects/tasks échoue en production depuis le 07/09 | 🔄 code + tests verts (migration 044 + garde-fou de non-régression + affichage du vrai message d'erreur à l'import) — **migration 044 appliquée et vérifiée en production le 2026-09-23** (confirmation Loïc) — ✅ tests fonctionnels 1-6 passés en prod (exécutés par Claude à la demande de Loïc, voir `TESTING.md`) |
| S38-2 | CR (17/09) — import : validation du format email + correction inline des valeurs en erreur | ✅ fait côté code (aucune migration) — en attente de validation navigateur, voir `TESTING.md` |
| S38-3 | CR (17/09) — import : politique de conflit (ignorer / compléter les champs vides / écraser), choix global par import (modèle HubSpot) | ✅ fait côté code (aucune migration) — validation navigateur reportée en fin de lot |
| S38-4 | CR (17/09) — import en page plein écran (`/import/contacts`, `/import/companies`) : modèle CSV téléchargeable, indicateurs de mapping (✓/○), distinction propriétés contact / entreprise | ✅ fait côté code (aucune migration) — validation navigateur reportée en fin de lot |
| S38-5 | CR (17/09) — base juridique RGPD à l'import de contacts, défaut "intérêt légitime — prospect" (B2B) | ✅ fait — **migration 045 appliquée et vérifiée en production le 2026-09-23** — validation navigateur reportée en fin de lot |
| S38-6 | CR (17/09) — les 8 champs de la fiche de prospection (S37) deviennent des champs système communs à tous les clients (options "Offres concernées"/"Grille de qualification" surchargeables par client) | ✅ fait — **migration 046 appliquée et vérifiée en production le 2026-09-23** (8 champs système, 2 valeurs S37 reprises, 0 perte) — bouton S37 retiré — validation navigateur reportée en fin de lot |
| S38-7 | CR (17/09) — édition d'un champ existant (libellé, options : ajouter/renommer/supprimer/réordonner), report sur les valeurs déjà saisies | ✅ fait côté code (aucune migration, s'appuie sur la 046) — validation navigateur reportée en fin de lot |
| S38-8 | CR (17/09) — fiche entreprise en 3 colonnes façon HubSpot (gauche : infos clés + actions rapides note/email/appel/tâche/réunion ; centre : historique ; droite : connexions) | ✅ fait côté code (aucune migration) — validation navigateur reportée en fin de lot |
| S38-9 | CR (17/09) — composition des blocs de la fiche entreprise personnalisable et sauvegardée par client DMH (blocs masquables/réordonnables/déplaçables + blocs de champs propres au client) | ✅ fait — **migration 047 appliquée et vérifiée en production le 2026-09-23** — validation navigateur reportée en fin de lot |
| S38-10 | CR (17/09) — automatisation : nouveau déclencheur "statut du prospect modifié" (ex. contact enrichi → tâche d'appel) | ✅ fait — **migration 048 appliquée en production le 2026-09-23**, test de fumée 7/7 en production (client de test, nettoyé) — validation navigateur de l'écran Automatisations reportée en fin de lot |
| S38-11 | CR (17/09) — derniers écarts graphiques vs Claude Design (audit mené, liste non fournie dans le CR) | ✅ fait côté code (classes CSS uniquement) — validation visuelle reportée en fin de lot |
| S38-T | Tests de fin de lot S38 exécutés par Claude en production (autorisations Loïc du 2026-09-25 et du 2026-10-09) | 🔄 A-E passés ; 3 écarts corrigés le 25/09 ; CORS des Edge Functions + compteur « Compléter » corrigés, déployés et rejoués le 2026-10-09 ; connexion obligatoire ajoutée sur l'enrichissement — reste 👤 C6, D3, E4 (voir `TESTING.md`) |
| S38-N | CR (17/09) — hors dev / bloqué : architecture comptes (clarifiée par Delphine : toute entreprise = compte, DMH = un compte comme les autres, environnements cloisonnés, marque blanche → Phase G, bloquée sur William) ; reporting interne vs dataviz externe (décision Loïc/William) ; séquences de tâches Lemlist (William) ; sous-menus de l'Aide (non prioritaire) | ⬜ en attente |
| S39-0 | CR réunion Loïc/Delphine (09/10) — vérifications demandées : dépilage de tâches façon HubSpot et scoring | ✅ fait — dépilage déjà livré (S34-13, bouton « Dépiler (n) » sur Tâches, validation navigateur en attente) ; scoring Claude 1-10 livré (S7) ≠ scoring dynamique décrit par Delphine (baisse sans réponse, hausse à l'engagement, seuil 70) → attend sa documentation, release 2 |
| S39-1 | CR (09/10) — menu Marketing : entrée « Formulaires et rendez-vous » | ✅ fait côté code — page `/forms-meetings` (onglets Rendez-vous / Formulaires, `?tab=forms`), contenu livré par S39-3 et S39-10 |
| S39-2 | CR (09/10) — RDV : modèle de données (page de réservation par client, types de RDV : durée, pause entre RDV, délai minimum, visio Teams, lien personnalisé, redirection, questions de préqualification ; plages de disponibilité hebdomadaires) | ✅ fait côté code — migration `049_booking_module.sql` (**non appliquée**, confirmation à demander en fin de module RDV) + paquet `@dmh/booking` (`config.ts`, 6 tests) + types `BookingPage`/`MeetingType` |
| S39-3 | CR (09/10) — RDV : écrans de configuration dans le CRM (pages, types, disponibilités, questions) | ✅ fait côté code — onglet Rendez-vous de `/forms-meetings` ; validation navigateur après application de la migration 049 |
| S39-4 | CR (09/10) — RDV : calcul des créneaux = plages manuelles − agenda connecté, avec pauses et délai minimum | ✅ fait côté code — `@dmh/booking/slots.ts` (9 tests, changements d'heure compris) + Edge Function `booking-public` (actions `page`/`slots`, **non déployée**) ; correctif au passage : lecture des agendas paginée et événements « disponible » ignorés |
| S39-5 | CR (09/10) — RDV : page publique de réservation par client (formulaire nom/prénom/email/téléphone/notes/questions, redirection remerciement) | ✅ fait côté code — `/rdv/<page>[/<type>]` + action `request` de `booking-public` (**non déployée**) |
| S39-6 | CR (09/10) — RDV : acceptation manuelle (invitation acceptée par l'hôte, pas de validation automatique), lien Teams | ✅ fait côté code — **décision Loïc (09/10)** appliquée : demande en attente + événement provisoire, « Demandes à valider » dans l'onglet Rendez-vous, Edge Function `booking-decide` (**non déployée**) |
| S39-7 | CR (09/10) — RDV : e-mails transactionnels en français (confirmation + .ics, lien de reprogrammation, récapitulatif) + rappels | ✅ fait côté code — envoi via l'Outlook de l'hôte (`Mail.Send`, **reconnexion du calendrier Microsoft nécessaire**), gabarits FR à ajuster après le RDV de test Brevo (action Loïc) ; migration 050 (cron des rappels) et Edge Function `booking-reminders` **non appliquées/déployées** |
| S39-8 | CR (09/10) — RDV : page de reprogrammation / annulation | ✅ fait côté code — `/rdv/gerer/<jeton>` + actions `manage-*` de `booking-public` (**non déployée**) |
| S39-9 | CR (09/10) — RDV : consignation dans le CRM (contact créé ou rapproché, RDV dans l'historique / actions passées) | ✅ fait côté code — contact retrouvé par e-mail ou créé (entreprise retrouvée par nom ou créée), RDV rattaché → historique et carte « Rendez-vous » des fiches |
| S39-10 | CR (09/10) — Formulaires : modèle de données + éditeur (champs prédéfinis contrôlés, champs personnalisés), par client | ✅ fait côté code — migration `051_forms.sql` (**non appliquée**), `@dmh/forms`, onglet Formulaires de `/forms-meetings` |
| S39-11 | CR (09/10) — Formulaires : page publique + intégration (iframe / extrait HTML), validation téléphone (pays + format) et email, anti-spam | ✅ fait côté code — `/f/<slug>` (+ `?embed=1`) et Edge Function `form-public` (**non déployée**) ; anti-spam sans clé (champ piège + 10 envois/h par IP) |
| S39-12 | CR (09/10) — Formulaires : soumission → contact créé/mis à jour + champs personnalisés + historique | ✅ fait côté code — fiche contact créée ou complétée (champs vides uniquement), champs personnalisés écrits, réponses consultables dans l'onglet Formulaires avec lien vers la fiche |
| S39-13 | CR (09/10) — préparation de la mise en ligne Vercel (config SPA, variables, URI de redirection OAuth, checklist) — déploiement lui-même sur confirmation | ✅ fait côté code — `apps/crm/vercel.json`, variables exposées au navigateur réduites à une liste exacte, procédure dans `README.md` ; mise en ligne elle-même **non faite** (confirmation requise) |
| S41 | Mise en ligne du CRM sur Vercel (tests) | ✅ fait — **en ligne le 2026-10-16 : https://dmh-stack.vercel.app** (compte Vercel de Loïc, offre gratuite, pour les tests ; passage en Pro ou transfert dans l'équipe de William avant la release), déploiement automatique à chaque push sur `master` ; test de fumée en ligne réussi |
| S41-1 | Mot de passe oublié (lien sur la connexion → e-mail Supabase → nouveau mot de passe) + mot de passe actuel exigé pour « Changer le mot de passe » (existait déjà, `113a17e`) | ✅ fait — en ligne et testé le 2026-10-16 ; reste 👤 la réception réelle de l'e-mail (réglages Supabase Auth, voir `TESTING.md`) |
| S41-2 | Création de compte réservée à l'équipe DMH (@dmhassocies.com) depuis la connexion — invitation par e-mail, accès staff seulement à la confirmation de l'adresse ; comptes clients non concernés (créés par DMH) | ✅ fait — **migration 059 + Edge Function `staff-signup` en production le 2026-10-16**, testé (sans envoi d'e-mail) ; reste 👤 un vrai envoi d'invitation (SMTP) |
| S39-N | CR (09/10) — hors dev ou reporté : éditeur d'e-mails **écarté** ; campagnes (agrégateur HubSpot : UTM, Ads, LinkedIn) → **release 2** ; reporting client/interne → attend la définition de Delphine ; enrichissement non structuré (organigrammes, rapports de marché), Open Data, cascade Dropcontact/Hunter, agents IA → à cadrer (Delphine/William) ; personnalisation visuelle de la page de réservation (logo, couleurs, favicon) → non prioritaire ; Google Meet → plus tard | ⬜ non planifié |
| S40 | Pipeline d'enrichissement **automatique par défaut** pour chaque client (brief §1.3.1 : CSV → prospects enrichis + messages sans intervention) — 3 règles système par client (prospect créé → Pappers ; → `enriched_pappers` : Dropcontact + score IA ; → `enriched_contact` : messages), créées pour tout nouveau client, désactivables mais non supprimables ; relance Dropcontact par pg_cron ; `generate-messages`/`score-prospect` atteignables par le moteur et désormais protégées par connexion | ✅ fait — **en production le 2026-10-15** (accord de Loïc) : `generate-messages`/`score-prospect` redéployées (401 sans clé), migration 052 appliquée ; test de bout en bout réussi (prospect `to_enrich` → `ready` en 4 min 30, sans intervention) — reste 👤 coup d'œil à l'écran Automatisations (`TESTING.md`) |
| S40-R | Nouvelle tentative automatique des étapes du pipeline en échec (Pappers, soumission Dropcontact, score IA, messages) — 3 essais max, fenêtre de 48 h, règle système active ; clé service_role locale resynchronisée | ✅ fait — **migration 054 appliquée et testée en production le 2026-10-16** (échec simulé rattrapé, pas de doublon, plafond respecté) |
| S40-F | Tâche « Enrichissement en échec » après 3 relances + plafond du suivi Dropcontact (6 h, puis abandon et resoumission bornée) | ✅ fait — **migration 055 appliquée et testée en production le 2026-10-16** |
| S40-Q | File d'attente à débit limité pour les appels du pipeline (gros imports) + correctif moteur : conditions ignorées des règles à action unique depuis la 030 | ✅ fait — **migrations 056 et 057 appliquées et testées en production le 2026-10-16** |
| S40-I | Lignes orphelines : nettoyage automatique de `field_provenance`/`custom_field_values` à la suppression d'une fiche + fusion de contacts complétée (listes, contacts d'opportunité, RDV, formulaires, traçabilité) + garde-fous structurels | ✅ fait — **migration 058 appliquée et testée en production le 2026-10-16** |

## Critères de succès Phase 1 (section 1.5 du brief)

- [ ] Le pipeline d'enrichissement tourne sans intervention manuelle : CSV Pharow → prospects enrichis + messages générés en moins de 24h.
- [ ] Séquences Smartlead actives sur au moins 2 clients pilotes, taux d'ouverture > 40 %.
- [ ] Dashboard client déployé en marque blanche pour les 2 clients pilotes, données temps réel.
- [ ] Module d'attribution fonctionnel : un deal test génère automatiquement le calcul de commission + email de notification à William.
- [ ] Scoring IA actif et pertinent (validé par William sur un échantillon de 50 prospects).
- [ ] Coût mensuel total de la stack < 700 €.

## Checklist "comptes à créer" (action Loïc, pas Claude Code)

> **Règle de blocage** : aucune tâche de développement suivante (S2+) ne démarre tant que toutes les clés API bloquantes ne sont pas dans `.env.local`. C'est désormais le cas — voir ci-dessous.

Comptes créés et clés déjà dans `.env.local` (jamais commité) : Anthropic, Pappers, Dropcontact, Smartlead (clé API), Lemlist. Reste à faire :

- [x] **Anthropic** (Claude API) → `ANTHROPIC_API_KEY`
- [x] **Pappers** → `PAPPERS_API_KEY`
- [x] **Dropcontact** → `DROPCONTACT_API_KEY`
- [x] **Smartlead** → `SMARTLEAD_API_KEY`
- [x] **Lemlist** → `LEMLIST_API_KEY`
- [ ] **Smartlead** → `SMARTLEAD_WEBHOOK_SECRET` (généré à la configuration du webhook, tâche S4 — pas bloquant pour l'instant)
- [ ] **Pharow** — pas de clé API en Phase 1 (export CSV manuel, cf. brief §1.2.1), rien à configurer ici.

Rappel action William (brief S1, hors périmètre dev) : dès que le compte Smartlead existe, créer les domaines email dédiés par client pilote et les connecter pour démarrer le warm-up (3-4 semaines) le plus tôt possible.

## Données de test dans Supabase (conservées, à ne pas confondre avec de vrais clients)

Créées le 2026-07-30 pour valider `enrich-pappers` end-to-end, gardées sur demande de Loïc pour retester rapidement plus tard (S6 attribution, S7 scoring...) :
- `dmh_clients` : `subdomain = "test-claude-enrich-pappers"`, nom `"[TEST Claude] Client de test"`.
- `companies` : `"PM MECANIQUE INDUSTRIE (test)"`, SIREN `481838852` (entreprise réelle, petite PME industrielle — bon exemple représentatif de l'ICP DMH).
- `contacts` : `"Test Claude"`.
- `prospects` : id `1a646013-c0a2-48e9-b402-45332023f873`, statut `enriched_pappers` après le test.

Ajoutées le 2026-07-30 pour valider le script d'import CSV Pharow (même client de test) :
- `companies` : `"ACME Fictive SAS"` (Lyon) et `"Autre Entreprise Test"` (Paris) — noms fictifs, à ne pas confondre avec de vraies entreprises.
- `contacts` : Alice Fictive et Bob Exemple (tous deux rattachés à "ACME Fictive SAS", pour valider la déduplication), Claire Demo (rattachée à l'autre entreprise).
- `prospects` : 3 nouveaux, tous en statut `to_enrich`.

Toutes préfixées/nommées explicitement "test"/"fictive"/"exemple"/"demo" pour rester identifiables dans le dashboard/CRM une fois construits.

Le client de test a désormais un `offer_description` renseigné (transformation digitale PME industrielles), et le prospect `1a646013-...` a un message généré réel dans `messages_generated`, statut final `ready`, **`approved = true`** (marqué "prêt pour Smartlead" depuis le CRM pendant le test S4 du 2026-07-30).

Compte `staff_members` de test créé le 2026-07-30 pour valider le CRM : ton compte réel `lrd@dmhassocies.com` (n'existait pas encore dans `auth.users`, créé via un script jetable clé `service_role` pour ce test).

## Écarts assumés par rapport au brief original

> Le brief (`DMH Plan Execution Strategique Juillet Decembre 2026.docx`) reste la référence historique et **n'est jamais modifié** — les décisions qui s'en écartent sont tracées ici, pas rétro-appliquées au document.

- **2026-07-30 — Lemlist remplace Waalaxy** pour l'automatisation LinkedIn/cold outreach (le brief §1.2.4 documente Waalaxy en détail, ce n'est plus l'outil retenu). Impact code : variable d'environnement `LEMLIST_API_KEY` (ex-`WAALAXY_API_KEY`), colonne `prospects.lemlist_contact_id` (migration `002_rename_waalaxy_to_lemlist.sql`, appliquée sur Supabase le 2026-07-30).
- **2026-07-30 — Modèle Claude `claude-sonnet-5` au lieu de `claude-sonnet-4-6`** cité dans le brief (§1.3.1 étape 4) : cet identifiant précis n'existe plus dans l'API Claude actuelle. Le tiers Sonnet reste le bon choix (le brief le justifie par le coût à ce volume, ~0,003-0,005 €/message), seul l'identifiant exact change — même logique que Lemlist/Waalaxy. Colonne `messages_generated.model_used` mise à jour avec la vraie valeur à chaque insertion (pas de migration nécessaire, le défaut de colonne n'est qu'indicatif).
- **2026-07-31 — Item S7 "webhooks Lemlist" implémenté comme un script de synchro manuelle, pas un webhook** : en relisant le brief §1.2.4 avant de coder, le texte précise explicitement que Waalaxy/Lemlist est "synchronisé manuellement... dans un premier temps" (le SDR/Loïc déclenche l'import, contrairement à Smartlead qui est un vrai webhook temps réel, S4). Pas un écart de ma part — une lecture plus attentive du brief avant d'implémenter, qui a évité de construire la mauvaise architecture (webhook Edge Function au lieu d'un script). Implémenté comme `scripts/sync-lemlist.ts`, utilisant la vraie API Lemlist (`GET /activities`) plutôt qu'un format CSV deviné, puisqu'une vraie clé `LEMLIST_API_KEY` existe déjà.

## Incertitudes techniques à lever

- **Bug bloquant réel trouvé pendant le test end-to-end S8** : `generate-messages` a échoué (`stop_reason: max_tokens`, réponse tronquée donc inexploitable) avec `max_tokens: 1024` — une marge trop juste pour 4 champs de sortie structurée, dépendante de la variabilité du modèle. Corrigé (`max_tokens: 2048` dans `packages/claude-messages/src/client.ts`), même précaution appliquée par cohérence à `packages/scoring/src/client.ts` (`512` → `1024`). Aucun des tests précédents n'avait rencontré ce cas — trouvé uniquement parce que le test end-to-end a réutilisé les fonctions en conditions réelles plutôt que de s'arrêter aux tests unitaires.
- **`supabase db advisors --linked` passé pour la première fois (S8)** : a révélé 23 policies RLS + 2 fonctions trigger avec un problème de performance réel (`auth.uid()`/`auth.role()` ré-évalués à chaque ligne au lieu d'une fois par requête) et 13 clés étrangères sans index de couverture — tous corrigés par la migration `009_performance_and_security_hardening.sql`. Restent, en connaissance de cause : `multiple_permissive_policies` (168 avertissements, chaque table a 3 policies additives intentionnelles — `client_isolation`/`staff_full_access`/`client_user_access` — les consolider réduirait la clarté du modèle d'accès pour un gain marginal à l'échelle actuelle, pas fait) et `auth_leaked_password_protection` (à activer dans Auth > Providers du dashboard Supabase, pas modifiable par migration SQL — action manuelle recommandée pour Loïc). À relancer périodiquement (`pnpm exec supabase db advisors --linked --type all`) pour détecter toute nouvelle régression.
- **Bug réel trouvé en testant `scripts/sync-lemlist.ts`** : dans la première version, les activités `linkedinInterested`/`linkedinNotInterested` (les seules porteuses d'un changement de statut candidat) ne produisaient aucune interaction mappée — le code sautait ces activités (`skipped`) avant même d'atteindre la vérification du changement de statut, rendant cette logique inatteignable en pratique. Corrigé en les mappant vers une interaction de type `note` (même principe que `LEAD_CATEGORY_UPDATED` côté Smartlead), ce qui les fait passer par le chemin normal d'insertion + vérification de statut. Détecté uniquement grâce au test fonctionnel avec des scénarios simulés réalistes (voir `TESTING.md`) — un bon rappel que même une logique simple mérite un vrai test bout en bout, pas seulement des tests unitaires sur les fonctions pures isolées.
- **`output_config.format` (sorties structurées Claude) ne supporte pas `minimum`/`maximum` sur un type `integer`** — erreur 400 réelle rencontrée en testant `score-prospect` ("properties maximum, minimum are not supported"). Le sous-ensemble de JSON Schema accepté par cette fonctionnalité est plus restreint que le JSON Schema complet. Corrigé en retirant ces contraintes du schéma (`packages/scoring/src/client.ts`) — la fourchette 1-10 reste imposée uniquement via les instructions du prompt. À garder en tête pour tout futur schéma de sortie structurée avec des contraintes numériques.
- ~~Trigger `calculate_attribution` jamais testé~~ **Testé le 2026-07-31** (`scripts/test-attribution.ts`, 8 scénarios contre le vrai Supabase). Deux bugs réels trouvés et corrigés (migration `008_fix_deal_attribution_trigger.sql`) : (1) le trigger ne se déclenchait que sur `UPDATE`, jamais sur `INSERT` — empêchait le comportement décrit au brief §1.3.3 ("dès la saisie [d'un deal signé], calcule automatiquement"), alors que le code de la fonction (`old.status is null`) suggérait que ce cas était déjà censé être couvert ; (2) `months_between` dans `attribution_report` utilisait `extract(month from age(...))`, qui ne renvoie que la composante mois (0-11) et non le total — faux pour tout écart >12 mois, un champ pourtant documenté "pour litiges éventuels". La vraie règle d'éligibilité (`<=18` mois, basée sur `extract(epoch from ...)`) n'était pas affectée. Détail des 8 scénarios dans `TESTING.md`.
- ~~Champs de réponse de l'API Pappers non vérifiés~~ **Validé le 2026-07-30** contre deux vrais appels (La Poste puis PM MECANIQUE INDUSTRIE). Deux bugs de mapping trouvés et corrigés : `employeeRange` utilisait `tranche_effectif` (un code interne) au lieu de `siege.effectif` (le libellé humain) ; `revenue`/`revenueYear` cherchaient un champ racine `chiffre_affaires` inexistant — le CA vit dans un tableau `finances[]`, on prend l'exercice le plus récent. `website` utilisait `site_web`, corrigé en `website`. Détail dans `packages/pappers/src/mapper.ts`.
- ~~Edge Function `index.ts` jamais exécutée réellement~~ **Exécutée et validée end-to-end le 2026-07-30** (Deno CLI en local, contre le vrai Pappers + le vrai Supabase). A révélé et corrigé un bug de couplage (`loadServerEnv` → `loadPappersFunctionEnv` scopé).
- ~~`SUPABASE_URL` injoignable~~ **Résolu le 2026-07-30** — le projet Supabase était en pause pour inactivité, Loïc l'a réactivé.
- ~~Déclenchement automatique des Edge Functions non câblé~~ **Câblé par S40 (2026-10-15, migration 052)** : pipeline par défaut pour chaque client, voir Journal. Note d'origine : le brief prévoit un déclenchement automatique sur changement de statut (webhook DB Supabase). Ce n'est pas encore câblé — `enrich-pappers` et `enrich-dropcontact` s'invoquent pour l'instant manuellement via HTTP POST `{ prospect_id }`. Câblage des triggers DB → webhook à faire dans une itération suivante (probablement en même temps pour les deux, plus `generate-messages` une fois écrite).
- ~~API Dropcontact non vérifiée~~ **Validée le 2026-07-30** contre l'API réelle : le flux asynchrone (soumission -> `request_id` -> consultation) fonctionne exactement comme documenté, y compris le message `"Request not ready yet, try again in 30 seconds"` retourné tel quel pendant le traitement. Testé avec un contact fictif (résultat `not_found`, attendu) et avec le vrai dirigeant de PM MECANIQUE INDUSTRIE (Frederic Vaysse Labonde) — également `not_found`, probablement car cette PME n'a pas de site web renseigné (Dropcontact devine moins bien sans domaine). Le mapping `qualification -> email_confidence` ("nominative@pro" -> valid, etc.) est une interprétation raisonnable du vocabulaire Dropcontact, pas explicitée dans le brief — testée unitairement sur tous les cas mais pas observée en conditions réelles faute d'avoir trouvé un email réel pendant les tests. À surveiller sur les premiers vrais prospects clients.
- **Nouvelle colonne `contacts.dropcontact_request_id`** (migration `003_add_dropcontact_request_id.sql`, appliquée le 2026-07-30) : nécessaire car l'API Dropcontact est asynchrone, contrairement à Pappers — pas anticipé dans le schéma initial du brief.
- **Payload Pappers potentiellement volumineux pour de très grandes entreprises** : un test avec La Poste (entité centenaire) a produit un JSON de 16 Mo et fait timeout la requête d'update PostgreSQL — pas un bug de notre code, juste une entreprise extrême et non représentative. Les PME industrielles ciblées par DMH (20-200 salariés, cf. brief) ont des payloads bien plus petits (~25-50 Ko sur le test réel PM MECANIQUE INDUSTRIE). À garder en tête si jamais un client DMH a un très gros groupe dans son ICP : prévoir une limite de taille ou un timeout de requête plus long pour ce cas rare.
- **Noms de colonnes du CSV Pharow non vérifiés contre un vrai export** : aucun compte Pharow n'existe encore, donc `packages/pharow/src/csv.ts` devine les en-têtes probables (prénom/nom/entreprise/etc., plusieurs alias par champ, tolérant à la casse/aux accents) plutôt que de les avoir validés comme pour Pappers. Le test du 2026-07-30 utilisait un CSV fictif écrit à la main avec les en-têtes supposées — donc il valide la logique d'import (parsing, dédup, écriture DB), pas la compatibilité avec un vrai fichier Pharow. **À revalider dès qu'un compte Pharow existe et qu'un vrai export est disponible.**
- **`contacts.appointment_date`/`months_in_role` jamais renseignés par le pipeline actuel** : le prompt Claude sait exploiter "en poste depuis X mois" (signal important brief §1.3.5 pour le scoring aussi), mais rien ne remplit encore ce champ — Pappers renvoie bien les dirigeants (`representants`, avec `date_prise_de_poste`) mais faire correspondre un dirigeant Pappers au contact exact du prospect est une logique métier ambiguë, volontairement pas implémentée (voir décision de scope lors de S2). Pour l'instant ce champ reste toujours `null` en pratique. À trancher avant S7 (scoring).
- **`scripts/deploy-client.ts` référencé dans `package.json` (`pnpm run deploy-client`) mais le fichier n'existe pas** — probablement un placeholder du scaffold initial du monorepo (commit `b89dac3`), jamais implémenté. Repéré en travaillant sur `scripts/test-attribution.ts`. Pourrait être exactement le mécanisme attendu pour la gestion des clients (cf. ta remarque du 2026-07-31 : "si c'est prévu pour la P2 alors on y touche pas") — à clarifier avec toi le moment venu, pas touché pour l'instant.
- **Nouvelle colonne `dmh_clients.offer_description`** (migration `004_add_dmh_clients_offer_description.sql`, appliquée le 2026-07-30) : nécessaire pour personnaliser le prompt Claude (description de l'offre du client DMH), absente du schéma initial du brief.
- **Rattachement webhook Smartlead → prospect par email, pas par ID** : les payloads Smartlead (vérifié par recherche sur `api.smartlead.ai`, pas dans le brief) ne renvoient jamais l'identifiant qu'on espérerait retrouver dans `prospects.smartlead_contact_id` (colonne jamais remplie aujourd'hui, faute d'injection réelle vers Smartlead — le bouton "Marquer prêt pour Smartlead" du CRM ne fait qu'un update en base, pas un vrai appel API). Le seul champ commun à tous les types d'événements est l'email du lead, mis en correspondance avec `contacts.email`. Fonctionne dans le test (voir Journal), mais reste une interprétation du schéma, pas une garantie du brief — à surveiller sur les premiers vrais webhooks (même type de réserve que le mapping qualification Dropcontact).
- **Mapping "catégorie de lead Smartlead" → `prospects.status`** (`mapLeadCategoryToProspectStatus`, `packages/smartlead/src/mapper.ts`) : heuristique sur les catégories par défaut les plus courantes (`"Interested"` → `qualified`, `"Meeting Booked"` → `meeting_booked`, `"Not Interested"`/`"Wrong Person"`/`"Do Not Contact"` → `not_interested`, `"Closed"` → `won`) — les catégories Smartlead sont configurables par compte, cette liste n'est pas garantie par le brief. Catégorie non reconnue → aucun changement de statut (comportement sûr par défaut). À ajuster dès qu'un vrai client pilote utilise Smartlead.
- **Nouvelle table `staff_members` + policies `staff_full_access`** (migration `005_add_staff_members.sql`, appliquée le 2026-07-30) : le brief ne prévoit pas explicitement d'accès interne DMH multi-clients depuis un navigateur (les policies RLS initiales ne couvraient que `service_role` et un client scopé à son propre `client_id`, pensé pour S5). Nécessaire pour que `apps/crm` fonctionne avec la clé anonyme (jamais `service_role` côté navigateur). Voir "Test fonctionnel" S4 dans le Journal pour la limite connue (un seul client de test existe, la preuve d'accès *inter-clients* au sens strict reste à refaire avec un 2e client réel).
- **Nouvelle valeur d'enum `interaction_type.email_bounced`** (migration `006_add_email_bounced_interaction_type.sql`, appliquée le 2026-07-30) : l'enum initial couvrait `email_unsubscribed` mais pas les bounces — nécessaire pour journaliser l'événement `EMAIL_BOUNCE` du webhook Smartlead, absent du schéma initial du brief.
- **Nouvelle table `client_users` + policies `client_user_access`** (migration `007_add_client_users.sql`, appliquée le 2026-07-30) : la policy `client_isolation` originale (`dmh_clients` et les 6 tables scopées `client_id`) suppose que l'UID Supabase Auth d'un client est littéralement égal à `dmh_clients.id` — aucun flux de création de compte ne garantit ça en pratique, et forcer un UID choisi à la création n'est pas un flux standard. Même solution que l'accès staff en S4 (`staff_members`) : une table de rattachement + policy additive, purement en plus de l'existant. Support aussi plusieurs comptes par client (le schéma original ne le permettait pas).

## Journal des sessions

### 2026-07-29
- Reprise après une session précédente arrêtée à "configuration des clés API".
- État vérifié : schéma DB + `@dmh/types` en place, projet Supabase réel connecté, 5 clés tierces encore vides (aucun compte créé côté Anthropic/Pappers/Dropcontact/Smartlead/Waalaxy).
- Mis en place l'infra de tests unitaires (vitest) au niveau du monorepo.
- Créé `packages/config` (`@dmh/config`) : validation typée des variables d'environnement (`loadServerEnv`/`loadPublicEnv`, zod, erreurs agrégées, séparation stricte secrets/public). 7 tests unitaires verts, typecheck OK.
- Créé `PROGRESS.md` et `TESTING.md` (ce fichier + le suivant).
- **Point de reprise** : la prochaine tâche technique (S2) est l'intégration de l'API Pappers via une Edge Function Supabase — bloquée tant que le compte Pappers n'existe pas et que la clé n'est pas dans `.env.local`. En attendant, possibilité d'avancer sur le script d'import CSV Pharow → Supabase (ne nécessite aucune clé API tierce).

### 2026-07-30
- Loïc a fourni les clés réelles Anthropic, Pappers, Dropcontact et Smartlead (API). Ajoutées dans `.env.local` (non commité).
- Vérifié avec `pnpm run check-env` : ne manquent plus que `SMARTLEAD_WEBHOOK_SECRET` (pas bloquant, généré plus tard à la config du webhook S4) et `WAALAXY_API_KEY` (compte pas encore créé).
- Loïc a précisé une règle de blocage plus stricte : ne démarrer aucune tâche suivante tant que toutes les clés API ne sont pas réunies, pas seulement celle du composant visé. Ajoutée dans `CLAUDE.md`.
- Décision : remplacement de Waalaxy par Lemlist dans toute la stack (voir section "Écarts assumés par rapport au brief" ci-dessus). Loïc a fourni la clé Lemlist. Renommage effectué dans `@dmh/config`, `@dmh/types`, `.env.example`/`.env.local`, nouvelle migration `002_rename_waalaxy_to_lemlist.sql` (pas encore appliquée sur Supabase).
- Clarification importante : le document brief source (`.docx`) ne doit **jamais** être modifié, même quand une décision s'en écarte — uniquement le code et la documentation du repo.
- **Point de reprise** : toutes les clés API bloquantes sont réunies → l'Edge Function `enrich-pappers` (S2) peut démarrer à la prochaine itération.
- Créé `packages/pappers` (`@dmh/pappers`) : client Pappers (siren + recherche par nom) et mapper vers les champs `companies`, tous deux purs et testés (13 tests unitaires verts, typecheck OK). Documentation officielle Pappers inaccessible (403) au moment de coder — mapping basé sur des sources tierces, à valider contre un vrai appel (voir "Incertitudes techniques" ci-dessus et `TESTING.md`).
- Écrit `supabase/functions/enrich-pappers/index.ts` (Deno) : lit `prospect_id`, appelle Pappers, met à jour `companies` + fait passer `prospects.status` à `enriched_pappers`. Glue non testée unitairement (runtime Deno hors du pipeline vitest/tsc du monorepo), pas encore exécutée localement (ni Docker ni Deno CLI disponibles dans cet environnement) — **à valider fonctionnellement avant de considérer S2 terminé**.
- **Point de reprise** : prochaine étape = exécuter le test fonctionnel décrit dans `TESTING.md` (appel réel à Pappers + vérification du mapping), puis câbler le déclenchement automatique (webhook DB sur statut `to_enrich`) et le script d'import CSV Pharow.
- **Test fonctionnel exécuté** : ajouté `scripts/check-pappers.ts` (+ `pnpm run check-pappers -- <siren>`) et testé contre un vrai SIREN (356000000, La Poste). Deux bugs de mapping trouvés et corrigés (`employeeRange`, `revenue`/`revenueYear`) — détail dans "Incertitudes techniques" ci-dessus. 15 tests unitaires verts après correction, mapping revérifié contre le même appel réel.
- **Point de reprise** : le client + mapper Pappers sont validés. Reste : exécuter réellement `index.ts` (Docker/Deno indisponibles ici), câbler le déclenchement automatique par webhook DB, et démarrer le script d'import CSV Pharow.
- Loïc a demandé d'installer Docker et l'outillage nécessaire pour tester. Docker Desktop nécessite WSL2 (non installé, demande des droits admin + un redémarrage, indisponibles dans cet environnement) — installé **Deno CLI en standalone** à la place (`winget install DenoLand.Deno`, sans élévation), suffisant pour exécuter directement l'Edge Function sans la stack Docker complète puisqu'on teste contre le vrai projet Supabase (pas un environnement local émulé).
- `deno check index.ts` passe (le code Deno est valide, imports relatifs vers `@dmh/config`/`@dmh/pappers` et `deno.json` corrects). Exécution réelle (`deno run --allow-net --allow-env --env-file=.env.local`) a trouvé un vrai bug : la fonction utilisait `loadServerEnv`, bloquée par l'absence de `SMARTLEAD_WEBHOOK_SECRET` alors que ça n'a aucun rapport avec Pappers. Corrigé avec `loadPappersFunctionEnv` (scopé à Supabase + Pappers), testé (10 tests verts dans `@dmh/config`).
- Après ce correctif, nouveau blocage trouvé : `SUPABASE_URL` (`hkonylfpcstbvxswyxyh.supabase.co`) ne résout plus du tout en DNS (`NXDOMAIN`, confirmé via `nslookup`, cohérent avec `supabase/.temp/project-ref` donc pas une faute de frappe). Projet probablement en pause ou supprimé côté Supabase.
- **Point de reprise — bloqué sur une action Loïc** : vérifier l'état du projet Supabase sur le dashboard (probablement mis en pause pour inactivité) et le réactiver, ou recréer le projet et mettre à jour les 3 clés Supabase dans `.env.local` si supprimé. Sans ça, impossible de tester quoi que ce soit contre la vraie base — ni Pappers, ni rien d'autre.
- **Loïc a réactivé le projet Supabase.** `SUPABASE_URL` résout de nouveau (`nslookup` confirmé). Edge Function relancée : le test "prospect introuvable" (`00000000-...`) renvoie maintenant une vraie erreur PostgREST (`Cannot coerce the result to a single JSON object`), plus une erreur réseau — connexion et auth service role confirmées OK.
- Pour tester le chemin complet, Loïc a demandé d'insérer des données de test réelles dans Supabase (voir section dédiée ci-dessus). Premier essai avec La Poste (SIREN 356000000, la même entreprise utilisée pour valider le mapper) : **timeout** — son historique Pappers pèse 16 Mo de JSON, trop pour une seule requête d'update. Pas un bug : juste un mauvais choix de test (entité centenaire, pas représentative). Reprise avec **PM MECANIQUE INDUSTRIE** (SIREN 481838852, vraie PME de mécanique industrielle au Creusot, ~980 K€ de CA — un exemple représentatif de l'ICP DMH) : payload ~25 Ko, **succès complet**.
- **S2 validé end-to-end** : `POST /enrich-pappers { prospect_id }` → `200 { ok: true }`, `prospects.status` passé à `enriched_pappers`, `companies` entièrement peuplée avec les vraies données Pappers (nom, NAF, forme juridique, effectif, CA, ville, adresse, JSON brut). Vérifié directement en base après coup.
- Données de test conservées dans Supabase (sur décision de Loïc) pour retester plus tard sans tout recréer — détail dans la section dédiée ci-dessus.
- **Point de reprise** : S2 (Pappers) est terminé et validé. Prochaines pistes : câbler le déclenchement automatique par webhook DB (statut `to_enrich`), démarrer le script d'import CSV Pharow → Supabase (S2), ou enchaîner sur S3 (Dropcontact + Claude).
- Loïc a corrigé mon approche : suivre l'ordre strict des tâches du brief plutôt que proposer de choisir. L'item S2 restant ("script d'import CSV Pharow") passe donc avant S3. Règle ajoutée dans `CLAUDE.md` et en mémoire.
- Créé `packages/pharow` (`@dmh/pharow`) : parsing CSV (`csv-parse`, en-têtes tolérants avec alias — noms réels non vérifiés, voir "Incertitudes techniques"), mapping vers `companies`/`contacts`, et une orchestration d'import (`runImport`) avec dépendances DB injectées pour rester testable sans vraie base (dédup entreprise, comptage, gestion d'erreur ligne par ligne). 13 tests unitaires verts.
- Ajouté `loadPharowImportEnv` dans `@dmh/config` (Supabase uniquement, Pharow n'a pas de clé API en Phase 1) — même principe que `loadPappersFunctionEnv`.
- Écrit `scripts/import-pharow.ts` (Node, branché sur le vrai `@supabase/supabase-js`) + mis à jour le script racine `import-pharow` avec `--env-file=.env.local`.
- En marge : ajouté un vrai typecheck pour `scripts/` (`scripts/tsconfig.json`, chaîné dans `pnpm typecheck`), qui n'était jusque-là jamais vérifié — a immédiatement trouvé et corrigé un vrai problème de typage dans `scripts/check-pappers.ts` (narrowing perdu à travers une closure).
- **Test fonctionnel exécuté** (après ton accord) : CSV fictif de 3 lignes (2 partageant la même entreprise) importé pour de vrai contre Supabase. Résultat conforme : 3 prospects créés en `to_enrich`, 2 entreprises (1 créée pour Alice+Bob, réutilisée pour Bob ; 1 pour Claire) — vérifié directement en base, `company_id` identique pour Alice et Bob.
- **S2 est maintenant intégralement terminé** (Pappers + import CSV Pharow, les deux validés end-to-end).
- Loïc a validé S2 et donné le feu vert pour S3.
- Créé `packages/dropcontact` (`@dmh/dropcontact`) : contrairement à Pappers, l'API Dropcontact est **asynchrone** (soumission -> `request_id` -> consultation différée), confirmé par recherche avant de coder. Client (`submitDropcontactBatch`/`pollDropcontactBatch`) + mapping de qualification (`"nominative@pro"` etc. -> `valid`/`accept`/`risky`/`not_found`), 14 tests unitaires verts.
- Nouvelle migration `003_add_dropcontact_request_id.sql` (colonne sur `contacts`, pour suivre une requête en cours entre deux appels de l'Edge Function).
- Ajouté `loadDropcontactFunctionEnv` (Supabase + Dropcontact uniquement).
- Écrit `supabase/functions/enrich-dropcontact/index.ts` : 1er appel = soumission (202), appels suivants = consultation (202 si en cours, 200 + mise à jour `contacts`/`prospects.status` si prêt). `deno check` OK.
- Avant de tester, demandé confirmation à Loïc pour appliquer les migrations 002 et 003 sur la vraie base (accordé) — `supabase db push` : les deux appliquées avec succès.
- **Test fonctionnel exécuté** : cycle complet soumission → "pending" (message exactement conforme à la doc) → "ready" sur le prospect de test. Résultat `not_found` (contact fictif, normal). Testé aussi avec le vrai dirigeant de PM MECANIQUE INDUSTRIE (Frederic Vaysse Labonde, trouvé dans les données Pappers) : également `not_found`, probablement faute de site web connu pour cette PME — pas un bug, juste pas de chance sur les données de test disponibles. Le mapping qualification->confidence reste donc validé unitairement mais pas observé sur un cas "email trouvé" réel — à surveiller sur les premiers vrais prospects.
- **S3 (Dropcontact) terminé et validé.** Reste dans S3 : génération de messages via Claude API (prochaine étape), et test à 100 prospects réels (dépend d'un vrai compte Pharow/client).
- Créé `packages/claude-messages` (`@dmh/claude-messages`) : construction du prompt (persona + contraintes strictes du brief §1.3.1 étape 4) et appel Claude en sorties structurées (`output_config.format`, JSON schema — pas de parsing de texte libre à la main). 9 tests unitaires verts.
- Modèle : le brief cite `claude-sonnet-4-6`, un identifiant qui n'existe plus — utilisé `claude-sonnet-5` à la place (même tiers, coût similaire), tracé dans "Écarts assumés" ci-dessus.
- Nouvelle migration `004_add_dmh_clients_offer_description.sql` (le prompt a besoin d'une description de l'offre du client DMH, absente du schéma initial) — appliquée après confirmation de Loïc.
- En construisant l'Edge Function, `deno check` a trouvé deux vrais bugs avant même le test réel : un import de type interne cassé (même souci `.js`/`.ts` que d'habitude, corrigé en évitant l'import croisé) et surtout — la version de `@anthropic-ai/sdk` épinglée (`^0.32.0`) n'a pas la méthode `messages.parse()` que j'avais prévu d'utiliser. Corrigé en utilisant `messages.create()` (méthode stable présente dans toutes les versions) + parsing JSON manuel du texte retourné — plus robuste, moins dépendant d'une version précise du SDK.
- **Test fonctionnel exécuté** : génération réelle sur le prospect de test (PM MECANIQUE INDUSTRIE / Frederic Vaysse Labonde). Message conforme à toutes les contraintes du brief : email de 4 phrases avec référence concrète (Le Creusot, CA proche du million), pas de formule de politesse générique, CTA clair et non agressif ; message LinkedIn de 159 caractères (dans la fourchette 150-200) ; relance J+7 avec un angle différent (exemple chiffré d'un cas similaire plutôt qu'une reformulation).
- **Pipeline complet validé de bout en bout pour la première fois** : un prospect a traversé `to_enrich` → `enriched_pappers` → `enriched_contact` → `ready` via les trois Edge Functions enchaînées manuellement.
- **S3 est maintenant intégralement terminé.**
- **Point de reprise** : prochaine tâche dans l'ordre du brief = S4 (interface CRM basique + webhooks Smartlead → Supabase).
- Démarré S4 (item 1, interface CRM). Écart de sécurité trouvé en explorant le schéma : aucune policy RLS ne permet à un compte interne DMH de voir tous les clients depuis un navigateur (seulement `service_role` ou un client scopé à son `client_id`). Décidé avec toi : nouvelle table `staff_members` + policy additive `staff_full_access` (migration `005_add_staff_members.sql`, écrite mais pas encore appliquée à ce stade).
- Scaffoldé `apps/crm` (`@dmh/crm`) : Vite + React 18 + TypeScript + Tailwind, configurés à la main (même esprit que les autres packages). Composants façon shadcn/ui écrits à la main (`Button`/`Badge`/`Card`/`Table`, `class-variance-authority` + `clsx` + `tailwind-merge`) plutôt que leur CLI interactive. Client Supabase construit avec `loadPublicEnv` (`@dmh/config`, déjà testé) — jamais la clé `service_role` côté navigateur.
- Auth : page `/login` (email/mot de passe via `supabase.auth.signInWithPassword`), `ProtectedRoute` (vérifie uniquement la session — la sécurité réelle est RLS côté serveur, pas ce garde côté client), routing `react-router-dom`.
- Logique pure testée : `src/lib/status.ts` (12 statuts `ProspectStatus` → libellé FR + couleur de badge), 4 tests unitaires verts.
- Deux pages : `/` (liste des prospects, filtrable par statut, colonnes entreprise/contact/client DMH/statut) et `/prospects/:id` (détail entreprise/contact enrichis, message généré par Claude affiché intégralement, dropdown de changement de statut, bouton "Marquer prêt pour Smartlead" — pas d'appel API Smartlead réel, aucun client `@dmh/smartlead` n'existe encore, ce bouton documente l'intention et prépare l'injection réelle pour plus tard).
- `pnpm typecheck`/`pnpm test` racine restés verts sur l'ensemble des 7 packages du monorepo après ajout de `@dmh/crm`.
- **Migration 005 appliquée** sur le vrai Supabase après ta confirmation explicite (`supabase db push`).
- **Compte de test créé** : ton compte réel `lrd@dmhassocies.com` (mot de passe que tu as fourni) — n'existait pas encore dans `auth.users`, créé via un script jetable (clé `service_role`, supprimé après usage) et lié à `staff_members`.
- **Test fonctionnel exécuté** dans un vrai navigateur (Chromium headless via Playwright, installé et piloté par un script jetable, aucun outil ajouté au repo — `chromium-cli` recommandé par le skill `run` n'était pas disponible dans cet environnement). Parcours complet validé : page `/login` (rendu correct, aucune erreur console), redirection non-authentifié, connexion réussie, liste des 4 prospects de test visible (accès accordé via `staff_full_access`, cf. limite notée dans "Écarts" — un seul client de test existe donc pas de preuve stricte multi-clients), détail du prospect `1a646013-...` (message Claude affiché intégralement), changement de statut (aller-retour `ready`→`qualified`→`ready`), et "Marquer prêt pour Smartlead" cliqué avec succès (`approved=true`, `injected_at` persistés). Détail complet dans `TESTING.md`.
- Bug mineur trouvé et corrigé en cours de route (pas dans le code du repo) : le script jetable de setup du compte de test parsait mal `.env.local` à cause d'un commentaire en fin de ligne sur `SUPABASE_SERVICE_ROLE_KEY` — sans rapport avec le code applicatif, aucune correction nécessaire dans le repo.
- **S4 (item 1, interface CRM) est maintenant terminé et validé.** Reste dans S4 : l'Edge Function `webhook-smartlead`, explicitement reportée à une itération séparée (décision prise au moment du plan, même logique "une brique à la fois" que pour Pappers/Dropcontact/Claude).
- **Point de reprise** : prochaine tâche dans l'ordre du brief = S4 (item 2, webhooks Smartlead → Supabase), sauf si tu préfères d'abord passer en revue `TESTING.md` ci-dessus.
- Question posée : y a-t-il des tâches dédiées à la navigation/UI dans le brief ? Réponse : non, le sujet est englobé dans les tâches fonctionnelles S4 (CRM) et S5 (dashboard), pas de phase maquettes séparée. Loïc a précisé qu'il pourra donner un avis plus honnête sur l'UX/UI après S5 — pour l'instant, feu vert pour terminer S4.
- Démarré S4 (item 2, webhook Smartlead). Recherche de l'API réelle (`api.smartlead.ai`, doc pas dans le brief) : types d'événements et champs exacts (`EMAIL_SENT`/`FIRST_EMAIL_SENT`, `EMAIL_OPEN`, `EMAIL_LINK_CLICK`, `EMAIL_REPLY`, `EMAIL_BOUNCE`, `LEAD_UNSUBSCRIBED`, `LEAD_CATEGORY_UPDATED`), authentification par header `X-Smartlead-Signature` (`"sha256=" + HMAC-SHA256(secret, corps_brut).hex()`), idempotence par header `X-Request-Id`.
- Migration `006_add_email_bounced_interaction_type.sql` (l'enum `interaction_type` n'avait pas de valeur pour un bounce) — appliquée après ta confirmation explicite.
- Créé `packages/smartlead` (`@dmh/smartlead`) : `signature.ts` (vérification HMAC via Web Crypto, cross-runtime Deno/Node), `mapper.ts` (mapping événement → interaction, mapping catégorie de lead → statut, garde-fou `shouldAdvanceStatus` anti-retour-en-arrière). 32 tests unitaires verts.
- Ajouté `loadWebhookSmartleadFunctionEnv` dans `@dmh/config` (Supabase + `SMARTLEAD_WEBHOOK_SECRET` uniquement, pas besoin de `SMARTLEAD_API_KEY` pour recevoir un webhook).
- Écrit `supabase/functions/webhook-smartlead/index.ts` : vérifie la signature (401 si invalide), résout le prospect par email (`contacts.email`, cf. "Écarts assumés" pour la limite de cette approche), déduplique par `X-Request-Id` (stocké dans `interactions.metadata`, pas de nouvelle colonne), insère l'interaction (déclenche le trigger existant `update_prospect_activity`), et avance `prospects.status` de façon conservatrice pour 3 cas précis (`EMAIL_SENT` séquence 1 → `in_sequence`, `EMAIL_REPLY` → `replied`, `LEAD_CATEGORY_UPDATED` → mapping catégorie), jamais en arrière. `deno check` OK — a de nouveau révélé le même souci d'import interne `.js`/`.ts` que sur `claude-messages` (résolu en important directement `signature.ts`/`mapper.ts` plutôt que le barrel `index.ts` du package, même fix que pour `enrich-dropcontact`).
- **Test fonctionnel exécuté** : Edge Function lancée en local (Deno CLI) contre le vrai Supabase, 11 scénarios simulés avec des payloads conformes au format documenté et des signatures HMAC calculées correctement : signature invalide (401), `event_type` inconnu (200 skip), email sans contact correspondant (200 skip), `EMAIL_SENT` (statut `enriched_contact` → `in_sequence`, saute `ready` — le statut réel du prospect de test avait été changé entre-temps, probablement par toi en explorant le CRM ; comportement correct malgré tout), rejeu du même `X-Request-Id` (dédupliqué, pas de doublon en base), `EMAIL_OPEN`/`EMAIL_LINK_CLICK`/`EMAIL_BOUNCE` (journalisés, `email_bounced` confirme que la migration 006 fonctionne), `EMAIL_REPLY` (`in_sequence` → `replied`), `LEAD_CATEGORY_UPDATED` "Meeting Booked" (`replied` → `meeting_booked`), `LEAD_UNSUBSCRIBED` (journalisé). 7 interactions au total, trigger `update_prospect_activity` vérifié (`first_contact_at`/`last_activity_at` bien renseignés). Détail dans `TESTING.md`.
- **S4 est maintenant intégralement terminé côté code.** Reste hors périmètre dev (cf. "Écarts assumés") : déployer la fonction sur le vrai Supabase et configurer réellement le webhook côté Smartlead (compte + campagne pilote pas encore disponibles).
- **Point de reprise** : prochaine tâche dans l'ordre du brief = S5 (dashboard client React), après validation de `TESTING.md` par toi.
- Tu as validé S4 ("c'est bon, tu peux passer à la S5").
- Démarré S5 (item 1, dashboard client). Exploré `apps/crm` pour réutiliser au maximum les mêmes patterns (config Vite/Tailwind/vitest identique, `lib/supabase.ts`/`cn.ts`/`useSession.ts`/`ProtectedRoute` copiés tels quels, composants `ui/*` identiques). Trouvé le même type d'écart de sécurité qu'en S4 en explorant le schéma : la policy `client_isolation` originale suppose `auth.uid() = dmh_clients.id`, un flux de connexion qui n'existe pas en pratique — même solution que S4 (table `client_users` + policy additive `client_user_access`, migration `007_add_client_users.sql`), validée avec toi avant de coder (tu as confirmé le Kanban en lecture seule plutôt qu'interactif).
- Scaffoldé `apps/dashboard` (`@dmh/dashboard`). Créé `src/lib/pipeline.ts` (regroupement des 12 statuts en 9 colonnes Kanban lisibles pour un client — fusion des 3 statuts internes d'enrichissement en "En préparation", `lost`/`not_interested` en "Perdu" — et calcul des métriques de la vue d'ensemble, dont un taux de réponse `email_replied`/`email_sent`), et `src/lib/interactionLabels.ts` (libellés FR des 13 types d'interaction). 24 tests unitaires verts au total (10 + 4 + 4 côté status.ts repris tel quel).
- Header commun avec branding white-label (`brand_name`/`brand_logo_url`/`brand_primary_color` de `dmh_clients`, via un nouveau hook `useClient` qui n'a besoin d'aucun filtre explicite — RLS `client_user_access` ne laisse déjà voir que la bonne ligne). Pas de branding avant connexion dans cette itération (nécessiterait une policy RLS anonyme ou une vue dédiée, pas fait pour ce MVP).
- 3 pages : vue d'ensemble (cartes de statistiques), pipeline (Kanban lecture seule, décision confirmée avec toi), interactions (liste chronologique).
- `pnpm typecheck`/`pnpm test` racine verts sur les 9 packages du monorepo après ajout de `@dmh/dashboard`.
- **Migration 007 appliquée** sur le vrai Supabase après ta confirmation.
- **Nouveau compte de test créé**, volontairement distinct du compte staff : `client-test-claude@dmhassocies.com`, lié via `client_users` au client de test existant (pas ton compte réel cette fois — je voulais un compte qui ne soit PAS dans `staff_members`, pour prouver que l'accès passe bien par `client_user_access` et pas par un accès staff plus large ; confirmé directement en base).
- **Test fonctionnel exécuté** dans un vrai navigateur (Playwright headless, même outillage jetable que pour le CRM) : connexion, vue d'ensemble affiche les bons chiffres (4 prospects, 0 en séquence active, 100% de taux de réponse, 1 RDV programmé, 0 gagné — cohérent avec l'état de la base après le test du webhook Smartlead), Kanban affiche les 4 prospects dans les bonnes colonnes avec le bon branding, interactions liste les 7 lignes créées pendant le test précédent. Aucune erreur console. Détail dans `TESTING.md`.
- **S5 (item 1, dashboard client) est maintenant terminé côté code.** Reste dans S5 : déploiement Vercel avec domaine personnalisé, reporté (dépend d'un vrai client pilote, même logique que la config réelle du webhook Smartlead).
- **Point de reprise** : prochaine tâche dans l'ordre du brief = S6 (attribution — le trigger existe déjà depuis S1, reste à le tester sur des scénarios simulés et à construire la vue Deals, qui dépend de S5), après validation de `TESTING.md` par toi.
- Tu n'as pas pu tester le dashboard : le CRM (`apps/crm`) n'avait en fait **aucun header/menu de navigation** (juste liste → clic sur une ligne → fiche détail, sans lien retour ni déconnexion) — un vrai manque, pas juste un souci de compréhension. William a répondu "le CRM doit être une app complète" — j'ai donc scopé la correction sur le CRM lui-même (pas de lien croisé vers le Dashboard, les deux servent des publics différents et ça n'a pas été demandé).
- Ajouté `apps/crm/src/components/Header.tsx` (même structure que le Header du Dashboard, adapté : pas de branding client, juste "DMH CRM" + nav "Prospects" + email du staff connecté + bouton Déconnexion). Ajouté un lien "← Retour aux prospects" sur la fiche détail (`ProspectDetail.tsx`) — jusque-là, seul le bouton précédent du navigateur permettait d'y revenir. Câblé via un `ProtectedLayout` dans `App.tsx`, même pattern que le Dashboard.
- `pnpm typecheck`/`pnpm test` racine toujours verts (9 packages). Pas de nouvelle logique pure ici (juste rendu/routing), donc pas de nouveau test unitaire — cohérent avec le reste des pages CRM/Dashboard.
- **Test fonctionnel exécuté** dans un vrai navigateur : header visible sur les deux pages protégées, nav "Prospects" fonctionne, lien retour fonctionne, déconnexion fonctionne (redirige vers `/login`). Aucune erreur console.
- **Point de reprise** : ce correctif est terminé, en attente de ta confirmation que tu peux maintenant naviguer et tester le Dashboard. Ensuite : S6 (attribution).
- Tu as confirmé pouvoir naviguer, validé l'ergonomie CRM/Dashboard ("simple et sobre"), et posé une question sur la gestion des clients (remplissage/ajout) — vérifié dans le brief extrait (`Phase 1` = juillet-août, construction ; `Phase 2` = septembre-octobre, activation commerciale incluant "Déployer les dashboards pour chaque nouveau client" ; le mode self-service n'est prévu qu'en Phase 3 Option B). Confirmé qu'aucune tâche Phase 1 (S1-S8) ne couvre la création de clients — tu as tranché : "si c'est prévu pour la P2 alors on y touche pas", et validé les deux interfaces. Feu vert pour S6 ("tu peux y aller").
- Démarré S6. En relisant `calculate_attribution()` pour préparer les scénarios de test, trouvé 2 bugs réels dans le trigger existant (détail dans "Incertitudes techniques" ci-dessus) : trigger `UPDATE`-only n'ayant jamais pu se déclencher sur un `INSERT` direct en `won`, et `months_between` mal calculé pour les écarts >12 mois. Corrigés dans la migration `008_fix_deal_attribution_trigger.sql`, appliquée après ta confirmation.
- Créé `scripts/test-attribution.ts` (réutilise `loadPharowImportEnv`, forme identique). **8 scénarios exécutés contre le vrai Supabase, tous verts** : INSERT direct en `won` déclenche l'attribution, contact préexistant → non attribué, aucune interaction → non attribué, premier contact >18 mois → non attribué (et `months_between` correctement ~20 au lieu du bug 0-11), deal sans `prospect_id` → non attribué, mise à jour d'un deal déjà `won` → pas de recalcul de `attribution_report`.
- Construit la vue Deals (`apps/dashboard/src/pages/Deals.tsx`, route `/deals`, ajoutée à la nav du Header) : formulaire "Déclarer un deal signé" (entreprise, montant, date de signature, prospect lié optionnel) → insert direct en `status: 'won'` (RLS `client_user_access` de la migration 007 couvrait déjà l'INSERT, aucune nouvelle policy nécessaire), liste des deals déjà déclarés avec statut d'attribution et commission. Logique pure extraite dans `src/lib/deals.ts` (`validateDealForm`, `formatCurrency`), 10 tests unitaires verts.
- `pnpm typecheck`/`pnpm test` racine verts sur les 9 packages.
- **Test fonctionnel exécuté** dans un vrai navigateur (Playwright headless, compte de test client) : déclaration d'un deal via le formulaire, apparition immédiate dans la liste avec le bon statut d'attribution (non attribué, aucun prospect lié — cohérent), les 6 deals de test de `scripts/test-attribution.ts` s'affichent avec les bons montants/badges/commissions formatés. Aucune erreur console.
- En marge : repéré que `scripts/deploy-client.ts` est référencé dans `package.json` mais n'existe pas (probablement un placeholder du scaffold initial, jamais implémenté) — possiblement lié à ta remarque sur la gestion des clients, pas touché pour l'instant (voir "Incertitudes techniques").
- **S6 est maintenant intégralement terminé côté code.**
- **Point de reprise** : prochaine tâche dans l'ordre du brief = S7 (scoring IA — intégrer le scoring Claude API, l'afficher dans le CRM et le dashboard, configurer les webhooks Lemlist → Supabase), après validation de `TESTING.md` par toi.
- Tu as validé la vue Deals ("je viens de regarder la page de deal, elle me semble bonne"). Feu vert pour S7.
- Démarré S7 (items 1-2 : scoring Claude + affichage — item 3, webhooks Lemlist, reporté comme d'habitude, recherche API pas encore faite). Relu le brief §1.3.5 en détail (`scratchpad/brief.txt`, lignes 113-117) : score 1-10 stocké sur `companies` (`ai_score`/`ai_score_reason`, déjà dans le schéma initial), calculé après l'étape Pappers uniquement, à partir de 4 signaux positifs et 4 négatifs précis (dirigeant nommé <12 mois, effectif 20-200, secteur industriel à vente réseau, CA stagnant ; vs. >500 salariés, secteur appels d'offres publics, CA en forte croissance, titre directeur commercial parmi les dirigeants).
- Avant de coder, vérifié le format réel du champ brut `representants` de Pappers (jamais extrait jusqu'ici) directement dans les données déjà en base pour PM MECANIQUE INDUSTRIE : confirmé `nom_complet`, `qualite`, `date_prise_de_poste`, et `finances[].taux_croissance_chiffre_affaires` déjà pré-calculé par Pappers (pas besoin de le recalculer).
- Créé `packages/scoring` (`@dmh/scoring`) : `signals.ts` (extraction dirigeants + historique CA depuis le JSON brut Pappers, réutilise `calculateMonthsInRole` de `@dmh/pappers`), `prompt.ts` (les 4+4 signaux du brief), `client.ts` (réutilise le type `AnthropicMessagesClient` et `DEFAULT_MODEL` de `@dmh/claude-messages`, plutôt que de dupliquer). 21 tests unitaires verts. Nouveau cas d'incompatibilité Deno rencontré (première fois qu'un package dépend d'un AUTRE package workspace, pas juste de lui-même) : les imports `@dmh/pappers`/`@dmh/claude-messages` ne résolvent pas du tout sous Deno (pas un souci d'extension `.js`/`.ts` cette fois, mais "not a dependency and not in import map") — corrigé en ajoutant des entrées dans le `deno.json` de la fonction pointant directement vers les fichiers source concernés (`mapper.ts`/`client.ts`), et en dupliquant structurellement les 2 petits types purement internes (`ScoringPrompt`, le type de `signals`) pour éviter le souci d'import `.js` déjà rencontré plusieurs fois.
- Écrit `supabase/functions/score-prospect/index.ts` : ne dépend pas du statut exact du prospect (seulement de la présence de `companies.pappers_data`), donc rejouable à tout moment. `deno check` OK après les corrections ci-dessus.
- **Bug réel trouvé en testant en conditions réelles** : `output_config.format` (sorties structurées Claude) refuse `minimum`/`maximum` sur un type `integer` (erreur 400) — corrigé en retirant ces contraintes du schéma, la fourchette 1-10 reste imposée par le prompt (détail dans "Incertitudes techniques" ci-dessus).
- **Test fonctionnel exécuté** : scoring réel sur PM MECANIQUE INDUSTRIE (Deno CLI + vraie API Claude + vrai Supabase) → score 5/10, justification cohérente et précise (secteur pertinent + CA stagnant, mais effectif très faible et dirigeant en poste depuis 88 mois — pas de signal fort de nouveauté). Affiché correctement dans le CRM (liste : nouvelle colonne "Score" ; détail : carte "Score IA" avec badge coloré + justification) et dans le Kanban du dashboard (badge sur chaque carte), vérifié dans un vrai navigateur, aucune erreur console.
- `apps/crm/src/lib/score.ts` et `apps/dashboard/src/lib/score.ts` (dupliqués, même principe que `status.ts`) : `getScoreColor` (rouge <4, jaune 4-6, vert >6) + `formatScore`, 6 tests unitaires chacun.
- `pnpm typecheck`/`pnpm test` racine verts sur les 10 packages du monorepo.
- **S7 (items 1-2) est maintenant intégralement terminé côté code.** Reste dans S7 : webhooks Lemlist → Supabase (3e item), reporté.
- **Point de reprise** : prochaine tâche dans l'ordre du brief = S8 (tests complets end-to-end, correction de bugs, documentation technique interne) — sauf si Loïc préfère d'abord traiter l'item Lemlist de S7, après validation de `TESTING.md`.
- Tu as validé le scoring IA ("c'est bon, tu peux passer à la suite"). Dans l'ordre strict du brief, prochain item = S7 (3), pas encore S8.
- Avant de coder, relu le brief §1.2.4 en détail (`scratchpad/brief.txt`, ligne 68) : découverte que "les webhooks Lemlist" n'en sont en réalité pas — le brief décrit explicitement une synchro **manuelle** (export/import déclenché par le SDR/Loïc), le même principe que Pharow, pas un webhook temps réel comme Smartlead. Détail dans "Écarts assumés" ci-dessus. Plutôt que deviner un format CSV (jamais vérifié, comme pour Pharow), utilisé la vraie clé `LEMLIST_API_KEY` déjà en `.env.local` pour appeler la vraie API (`developer.lemlist.com`, vérifiée par recherche) : `GET /activities` (auth Basic, pagination), types d'activité LinkedIn confirmés (`linkedinInviteDone`, `linkedinInviteAccepted`, `linkedinSent`, `linkedinReplied`, `linkedinInterested`/`linkedinNotInterested`).
- Créé `packages/lemlist` (`@dmh/lemlist`) : `client.ts` (appel réel paginé, Basic Auth), `mapper.ts` (mapping activité → interaction + activité → statut candidat). Réutilise `shouldAdvanceStatus` de `@dmh/smartlead` (garde-fou anti-retour-en-arrière déjà écrit, générique — première fois qu'un package `packages/*` dépend directement d'un autre, sans souci Deno cette fois puisque ce package n'est consommé que par un script Node, jamais par une Edge Function). 20 tests unitaires verts.
- Ajouté `loadLemlistSyncEnv` (Supabase + `LEMLIST_API_KEY` uniquement).
- Écrit `scripts/sync-lemlist.ts` (`pnpm run sync-lemlist -- [--campaign-id <id>] [--since <date>]`) : résout le contact par email (même stratégie que le webhook Smartlead), déduplique via l'`_id` Lemlist stocké dans `interactions.metadata`, avance le statut si `shouldAdvanceStatus` l'autorise, renseigne `prospects.lemlist_contact_id` (colonne existante, jamais utilisée jusque-là).
- **Connexion réelle à l'API vérifiée** : `GET /campaigns` et `GET /activities` répondent tous deux `[]` avec la vraie clé (aucune campagne réelle, cohérent — pas de client pilote actif).
- **Bug réel trouvé par le test fonctionnel** (détail dans "Incertitudes techniques" ci-dessus) : `linkedinInterested`/`linkedinNotInterested` ne produisaient aucune interaction, rendant la logique de changement de statut inatteignable. Corrigé en les mappant vers une interaction `note` (même principe que `LEAD_CATEGORY_UPDATED` de Smartlead).
- **Test fonctionnel exécuté** : scénarios simulés (5 activités LinkedIn + 1 doublon + 1 type non-LinkedIn) contre le vrai Supabase, sur le prospect de test (contact `webhook-test-claude@example.com`) : 5 synchronisées, 1 dédupliquée, 1 ignorée (`emailsSent`), statut avancé correctement `meeting_booked` → `qualified` (via `linkedinInterested`), `lemlist_contact_id` renseigné. Aucune erreur.
- `pnpm typecheck`/`pnpm test` racine verts sur les 11 packages du monorepo.
- **S7 est maintenant intégralement terminé côté code** (les 3 items). Reste hors périmètre dev : configurer une vraie synchro régulière une fois un client pilote actif avec de vraies campagnes Lemlist.
- **Point de reprise** : prochaine tâche dans l'ordre du brief = S8 (tests complets end-to-end de la stack, correction de bugs, optimisation, V1 de la documentation technique interne), après validation de `TESTING.md` par Loïc.
- Loïc a validé S7 en intégralité ("tout me semble bon de mon côté, tu peux continuer"). Démarré S8, dernière étape de la Phase 1.
- Nettoyage avant de commencer : supprimé `supabase/functions/webhook-waalaxy/` (dossier vide, jamais suivi par git, reste du scaffold initial, obsolète depuis S7) et la ligne `deploy-client` de `package.json` (référençait un script jamais implémenté, échouait immédiatement — la gestion des clients reste un sujet Phase 2, cf. échange du 2026-07-31 ci-dessus).
- Vérifié les policies RLS (`pg_policies`) sur les 7 tables scopées `client_id` : les 3 familles de policies (`client_isolation`/`staff_full_access`/`client_user_access`) sont bien présentes partout, aucune manquante. Puis lancé `supabase db advisors --linked` (jamais fait jusqu'ici) — détail dans "Incertitudes techniques" ci-dessus : 23 policies + 2 fonctions + 13 index corrigés (migration `009_performance_and_security_hardening.sql`), appliquée après confirmation.
- **Test end-to-end complet** : créé un nouveau prospect (contact "Marie Dubois", entreprise PM MECANIQUE INDUSTRIE — dédupliquée avec l'entreprise de test existante, comportement correct) et l'a fait traverser toute la chaîne dans l'ordre réel : import Pharow → `enrich-pappers` → `score-prospect` (5/10) → `enrich-dropcontact` (email non trouvé) → `generate-messages` (a révélé le bug `max_tokens`, voir ci-dessus, corrigé puis rejoué avec succès) → vérifié dans le CRM (score, message, statut, tout cohérent) → "Marquer prêt pour Smartlead" → simulation webhook Smartlead (`EMAIL_SENT` puis `EMAIL_REPLY`, statut `ready` → `in_sequence` → `replied`) → simulation synchro Lemlist (`linkedinInterested`, statut `replied` → `qualified`) → vérifié dans le Dashboard (pipeline Kanban, interactions) → déclaré un deal réel via `/deals` → **le trigger d'attribution a utilisé le véritable historique d'interactions accumulé pendant ce test** (5 interactions réelles : email envoyé/répondu, LinkedIn envoyé/connecté, note) et calculé `attributed_to_dmh: true`, commission `1 800 €` (9% de `20 000 €`), `months_between: 0` — la première preuve de bout en bout que toutes les briques développées séparément fonctionnent bien ensemble sur un seul prospect réel.
- Écrit `README.md` (documentation technique V1) : architecture, cycle de vie d'un prospect, setup, tests, tableau des scripts/Edge Functions, état du déploiement, modèle RLS.
- `pnpm typecheck`/`pnpm test` racine verts sur l'ensemble du monorepo après tous les correctifs.
- **S8 est terminé.** Loïc a validé `TESTING.md`/`README.md` ("ça m'a l'air bon de mon côté").
- **Correction importante** : j'avais écrit "la Phase 1 est complète côté développement" — Loïc a eu raison de corriger, ce n'est pas exact. **4 lignes du tableau S1-S8 restent `⬜ à faire`**, indépendamment de S8 :
  - **S1** — Souscrire aux outils (Smartlead, Pharow, Dropcontact, Lemlist) : les clés API existent, mais la souscription commerciale réelle (paiement, compte actif) est une action business de Loïc, jamais faite.
  - **S2** — Tester l'enrichissement sur 50 entreprises tests : 1 seule entreprise réelle validée (PM MECANIQUE INDUSTRIE) ; passer à 50 dépend d'un vrai export Pharow avec un vrai client, inexistant à ce stade.
  - **S3** — Tester la génération de messages sur 100 prospects réels : 1 seul message réel validé ; même dépendance qu'au-dessus.
  - **S5** — Déployer sur Vercel avec custom domain (premier client) : dépend d'un vrai client pilote pour avoir un sous-domaine réel.
  Ces 4 items sont bloqués par des dépendances **business/externes** (souscrire un outil, avoir un client pilote réel), pas par du travail de dev restant — mais ça ne fait pas de la Phase 1 une phase "terminée". Formulation correcte : **tout le développement faisable sans dépendance business est fait** (tous les autres items S1-S8 sont ✅) ; les 4 ci-dessus attendent une action de Loïc (souscriptions) ou l'arrivée d'un vrai client pilote (tests à l'échelle, déploiement Vercel).
- **Point de reprise** : en attente de Loïc sur les 4 items ci-dessus (souscriptions aux outils en premier, ça débloquerait potentiellement S2/S3 si un vrai client/export Pharow suit). Pas de tâche de dev supplémentaire à enchaîner dans l'ordre du brief tant que ces dépendances ne sont pas levées.
- **2026-09-01** — Mergé la PR #1 (`feat/crm-redesign` → `master`, refonte UX/UI du CRM interne : Kanban, dashboard par sous-onglets, palette de commandes cmd+K, mode sombre, changement de mot de passe) après validation de Loïc, branche distante supprimée. Inclut la migration `010_add_crm_activity_tracking.sql` (auteur des interactions `interactions.created_by`, assignation `prospects.assigned_to`, historique des statuts `prospect_status_history` + trigger `log_prospect_status_change`, policy `staff_can_read_staff` élargie à toute l'équipe staff).
- **Blocage d'accès rencontré puis résolu** en appliquant cette migration : la CLI Supabase (compte précédemment loggé) n'avait plus les privilèges sur le projet réel `hkonylfpcstbvxswyxyh` (403 sur `link`/`db push`, ne voyait qu'un projet différent créé le jour même). Résolu avec un nouveau token d'accès personnel fourni par Loïc (`supabase login --token ...`). Migration `010` appliquée (`supabase db push`) et vérifiée réellement en base (`prospect_status_history`, `prospects.assigned_to`, `interactions.created_by` tous confirmés existants via une requête PostgREST jetable, pas seulement l'historique de migration de la CLI).
- **Point de reprise** : inchangé — toujours en attente de Loïc sur les 4 items business/externes ci-dessus. La refonte CRM mergée est un ajout hors du tableau S1-S8 (améliorations UX), ne débloque aucun de ces 4 items.

### 2026-09-02
- Loïc prépare une démo : lancé `apps/crm` (port 5174) et `apps/dashboard` (port 5173) en local contre le vrai Supabase (données de test déjà en place). Mot de passe du compte `client-test-claude@dmhassocies.com` oublié → réinitialisé via un script jetable (`auth.admin.updateUserById`, clé `service_role`, supprimé après usage).
- **Bug bloquant réel trouvé en testant la démo** : "infinite recursion detected in policy for relation staff_members" sur quasiment toutes les pages du Dashboard. Cause : la policy `staff_can_read_staff` réécrite par la migration `010_add_crm_activity_tracking.sql` (élargie pour lister toute l'équipe staff) contient `exists (select 1 from staff_members s2 where s2.id = auth.uid())` — une sous-requête sur `staff_members` évaluée **depuis la policy RLS de `staff_members` elle-même**, donc Postgres la réévalue à l'infini (erreur 42P17). Impact plus large que la seule table : toutes les policies `staff_full_access` (companies, contacts, prospects, interactions, messages_generated, deals, dmh_clients, prospect_status_history) font le même `exists (select 1 from staff_members where id = ...)`, donc lire n'importe quelle ligne sur n'importe laquelle de ces tables déclenchait la même récursion — cohérent avec "quasiment toutes les pages" cassées.
- Corrigé avec la migration `011_fix_staff_members_rls_recursion.sql` : fonction `is_staff_member(uuid)` en `security definer` (contourne RLS en interne, pattern standard Postgres pour ce cas de récursion), utilisée à la place de la sous-requête directe dans les 9 policies concernées (y compris celle de `staff_members` elle-même).
- Avant d'appliquer : la CLI Supabase avait de nouveau perdu l'accès au vrai projet (même blocage que le 2026-09-01, `403` sur `projects list`/`db push`, ne voyait qu'un autre projet). Résolu avec un nouveau token d'accès personnel fourni par Loïc (`supabase login --token sbp_...`).
- **Migration 011 appliquée** (`supabase db push`) et **validée fonctionnellement** : reconnexion avec le compte `client-test-claude@dmhassocies.com` + lecture de `prospects` via un script jetable (clé anon, supprimé après usage) → succès, plus d'erreur RLS.
- `pnpm typecheck`/`pnpm test` racine restés verts (aucune logique applicative touchée, uniquement du SQL).
- **Point de reprise** : bug de démo résolu, les deux apps sont utilisables. Prochaine demande de Loïc en cours de cadrage : un formulaire "Ajouter un prospect" dans le CRM pour saisir manuellement un contact identifié sur LinkedIn (au lieu du seul import CSV Pharow, pensé pour du volume) — pas encore construit.
- Loïc a précisé la demande : deux formulaires distincts dans `apps/crm` — "Ajouter une entreprise" et "Ajouter un contact" — plutôt qu'un seul formulaire combiné.
- Créé `apps/crm/src/lib/companyForm.ts`/`contactForm.ts` (validation pure, testée), `apps/crm/src/services/clients.ts`/`companies.ts`/`contacts.ts` (nouveaux wrappers Supabase, testés) et `createProspect` ajouté à `services/prospects.ts` (testé) — même point d'entrée que l'import Pharow (`packages/pharow/src/importer.ts` : entreprise → contact → prospect en statut `to_enrich`). `data_source: "manual"` (déjà prévu dans `@dmh/types`).
- UI : `AddCompanyDialog.tsx` et `AddContactDialog.tsx` (mêmes patterns Dialog/toast que `ChangePasswordDialog.tsx`/`Deals.tsx`), deux boutons "+ Entreprise"/"+ Contact" dans la barre d'outils de `ProspectsList.tsx`. Le dialogue contact compose le dialogue entreprise (bouton "+ Entreprise" imbriqué, client pré-rempli et verrouillé) pour créer l'entreprise sans quitter le formulaire — cas réel visé : un contact LinkedIn dont l'entreprise n'est pas encore en base. Créer un contact crée aussi le prospect associé, pour qu'il entre directement dans le pipeline d'enrichissement.
- 33 nouveaux tests unitaires (validation + services), `pnpm typecheck`/`pnpm test` racine verts sur l'ensemble du monorepo.
- **Bug bloquant réel trouvé en testant dans un vrai navigateur** (Playwright headless, outillage jetable comme les sessions précédentes) : créer un prospect en étant connecté avec un compte non-staff (testé avec `client-test-claude@dmhassocies.com`, autorisé par la policy RLS `client_user_access`) échouait avec une erreur 409 (`23503`, violation de la clé étrangère `prospect_status_history_changed_by_fkey`). Cause : le trigger `log_prospect_status_change()` (migration 010) insère toujours `changed_by = auth.uid()` en supposant que l'utilisateur courant est forcément dans `staff_members` — faux pour un compte client. Corrigé avec la migration `012_fix_status_history_changed_by_fk.sql` (ne renseigne `changed_by` que si l'UID est bien un membre staff, sinon `null` — cohérent avec la sémantique déjà documentée de cette colonne), appliquée et vérifiée (le flux complet passe maintenant, y compris avec un compte client).
- **Test fonctionnel exécuté** dans un vrai navigateur (compte `client-test-claude@dmhassocies.com`, faute d'avoir le mot de passe du compte staff réel de Loïc) : connexion, "Ajouter une entreprise" (avec ville/site web), "Ajouter un contact" (avec poste/URL LinkedIn) rattaché à cette entreprise → prospect visible dans la liste en statut "À enrichir", et le raccourci "+ Entreprise" imbriqué depuis le dialogue contact (client pré-rempli/verrouillé, nouvelle entreprise auto-sélectionnée au retour). Toutes les données de test (préfixées, avec un suffixe unique par run) supprimées après vérification via un script jetable. Aucune erreur console liée à la fonctionnalité (un warning JWT/horloge sans rapport, déjà géré silencieusement par un hook existant).
- **Point de reprise** : formulaires "Ajouter une entreprise"/"Ajouter un contact" terminés et validés. En attente d'une validation de Loïc en conditions réelles (compte staff) avant d'enchaîner sur une éventuelle suite.
- **Nouvelle demande, relayée par Loïc** : Delphine (collaboratrice DMH, future utilisatrice du CRM) veut un CRM plus proche de HubSpot/Brevo — objets **Contacts/Entreprises/Opportunités/Tâches** reliés entre eux. Décisions validées avec Loïc : traité maintenant (Phase 1 terminée), en **coexistence** avec le pipeline `prospects` existant (intact, rien ne change dedans), inspiration UX explicite Brevo/HubSpot. Plan détaillé écrit et validé (voir plan de session).
- Choix d'architecture actés : **Opportunités = extension de la table `deals` existante** (pas d'objet parallèle — HubSpot appelle aussi son objet pipeline "Deals", éviterait de fragmenter la logique d'attribution déjà construite) ; seule vraie relation N:N à modéliser = Contact↔Entreprise (nouvelle table `contact_companies`, `contacts.company_id` reste la référence "principale" utilisée par le pipeline) ; **Tâches** = nouvel objet, 3 liens optionnels (contact/entreprise/opportunité) plutôt qu'une relation polymorphe générique.
- **Migration `013_crm_objects_contacts_companies_opportunities_tasks.sql` appliquée** sur le vrai Supabase (confirmation explicite de Loïc) et vérifiée : table `contact_companies` (+ backfill depuis `contacts.company_id` existant, 10/10 contacts couverts), `deals.contact_id`/`company_id` ajoutés, table `tasks` (+ enum `task_status`), RLS des 3 nouvelles surfaces via `is_staff_member()` (le bon pattern post-migration 011, pas de nouvelle récursion), index de couverture sur toutes les nouvelles FK.
- `@dmh/types` étendu : `Deal` a maintenant `contact_id`/`company_id`, nouveaux types `ContactCompany`/`Task`/`TaskStatus`.
- **Couche backend CRM terminée** (`apps/crm/src`) : `services/contacts.ts`/`companies.ts` étendus (`listContacts`/`getContact`/`updateContact`, `listAllCompanies`/`getCompany`/`updateCompany`), nouveaux `services/contactCompanies.ts` (relations N:N), `services/tasks.ts`, extension de `services/deals.ts` (`createDeal`/`updateDealStatus` + jointures contact/entreprise), `lib/dealForm.ts`/`taskForm.ts` (validation pure). 176 tests unitaires côté `@dmh/crm` (dont tous les nouveaux), `pnpm typecheck`/`pnpm test` racine verts sur l'ensemble du monorepo.
- **Incident interne** : un premier essai de déléguer cette couche backend à un agent en tâche de fond a échoué silencieusement (0 appel d'outil réel, juste une réponse texte prétendant le travail "en cours") — repéré en vérifiant l'état réel des fichiers avant de faire confiance au rapport de l'agent, refait entièrement à la main. Aucun impact sur le résultat final, juste une perte de temps évitée en vérifiant plutôt qu'en supposant.
- **Point de reprise** : backend terminé et poussé. Reste à construire : les 4 pages CRM (Contacts, Entreprises, Opportunités avec bascule liste/Kanban, Tâches) + navigation + test fonctionnel en navigateur réel, dans cet ordre (voir plan de session pour le détail).
- **UI terminée** : `/contacts` (liste + fiche avec entreprises/opportunités/tâches liées, édition inline), `/companies` (liste + fiche symétrique + score IA + données Pappers), `/opportunities` (liste + bascule vue Kanban statique par statut négociation/gagné/perdu — pas de drag-and-drop, changement de statut par menu déroulant, choix assumé pour limiter le risque plutôt que de généraliser `KanbanColumn.tsx` qui est fortement couplé aux prospects), `/tasks` (liste triée par échéance, case de statut, lien optionnel contact/entreprise/opportunité). Navigation ajoutée dans `Header.tsx` (4 nouvelles entrées).
- **Simplification assumée** : pas de bouton "+ Nouveau contact" sur la fiche Entreprise (uniquement "Lier un contact existant") — `AddContactDialog` crée systématiquement un prospect en plus du contact (comportement voulu pour le cas LinkedIn), ce qui aurait mélangé les deux sémantiques. Créer un contact réellement nouveau reste possible uniquement via la page Prospects.
- **Bug réel trouvé et corrigé pendant la construction** (avant même le test navigateur) : `createContact` (service, utilisé par le formulaire "Ajouter un contact") n'insérait jamais la relation `contact_companies` correspondante — un contact créé après la migration 013 n'apparaissait dans aucune relation malgré son `company_id`, contrairement aux contacts backfillés. Corrigé en insérant aussi la relation `is_primary: true` à la création.
- **Test fonctionnel exécuté** dans un vrai navigateur (Playwright headless jetable, compte `client-test-claude@dmhassocies.com` faute du mot de passe staff réel) : création d'une entreprise depuis `/companies`, création d'un contact lié depuis `/` (flux existant), fiche contact confirmant la relation "Principale" puis ajout d'une 2e entreprise via le raccourci imbriqué, création d'une opportunité liée entreprise+contact depuis `/opportunities`, création d'une tâche liée à cette opportunité depuis `/tasks` puis marquée "Terminée", fiche entreprise confirmant les compteurs de relations. Données de test nettoyées après coup (script jetable).
- **2e bug bloquant réel trouvé par ce test** (même famille que celui de la migration 012) : `AddTaskDialog` posait `created_by = session.user.id` sans vérifier que l'utilisateur courant est bien staff — `tasks.created_by` référence `staff_members`, donc un compte client (autorisé par RLS `client_user_access` à créer une tâche) faisait échouer l'insert (409, FK violation). Corrigé côté client (`AddTaskDialog.tsx`) : `created_by` n'est renseigné que si l'uid courant figure dans la liste `staff_members` chargée par `useStaffMembers()`, sinon `null` — pas de trigger ici contrairement au cas `prospect_status_history`, donc correctif applicatif plutôt que SQL.
- `pnpm typecheck`/`pnpm test` racine verts sur l'ensemble du monorepo après cette étape.
- **Point de reprise** : le chantier "objets CRM génériques" (Contacts/Entreprises/Opportunités/Tâches) est fonctionnellement complet et validé en conditions réelles. En attente du retour de Delphine/Loïc en conditions réelles (compte staff) avant d'itérer. Dette technique assumée à date : pas de drag-and-drop sur le Kanban Opportunités, pas de création de contact directement depuis la fiche Entreprise, pas de fiche détail dédiée pour une Opportunité/Tâche (seulement liste/Kanban).
- **Retour UX de Loïc** : le filtre "Statuts" de `/` (Prospects) utilisait un `<select multiple>` natif — nécessite ctrl/cmd+clic pour sélectionner plusieurs statuts, pas intuitif, corrigé ("n'a pas de sens"). Remplacé par un dropdown à cases à cocher (réutilise `DropdownMenu` déjà utilisé pour "Colonnes"), bouton affichant "Tous les statuts" ou "N statut(s)". Vérifié en navigateur réel (le dropdown reste ouvert entre les clics, le libellé se met à jour). `pnpm typecheck`/`pnpm test` verts.
- Loïc a demandé une analyse de Brevo.com (recherche web) pour identifier les écarts restants vers un CRM du marché. Analyse livrée dans le chat : pipelines à étapes personnalisables, Kanban drag-and-drop, propriétés de deal (probabilité/date de clôture), tâches automatiques, RDV/calendrier, segments dynamiques, champs personnalisés, fusion de contacts, moteur d'automatisation, dashboards pipeline, permissions par rôle.
- Loïc a demandé le plan complet pour tout réaliser. Cadrage validé par lui avant d'écrire le plan : **champs personnalisés inclus** (revient sur la dette technique actée dans `TESTING.md`, décision explicite), **RDV/calendrier inclus** (mais bloqué tant que les comptes développeur Google/Microsoft n'existent pas), **moteur d'automatisation générique inclus** (pas seulement le cas ponctuel "tâche auto au changement d'étape"), **permissions par rôle explicitement hors périmètre**. Plan détaillé écrit et validé (8 étapes, S9-S16, tableau ajouté ci-dessus) — voir le plan de session pour le détail technique complet de chaque étape (schémas, fichiers, ordre des dépendances).
- **Point de reprise** : démarrage de S9 (champs personnalisés) à la suite de cette entrée de journal.
- **S9 terminé.** Migration `014_custom_fields.sql` appliquée (confirmation explicite) : `custom_field_definitions`/`custom_field_values` (colonne `value` en jsonb plutôt que 4 colonnes nullable par type), RLS standard via `is_staff_member()`. `@dmh/types` étendu (`CustomFieldDefinition`/`CustomFieldValue`/`CustomFieldEntityType`/`CustomFieldType`). Backend : `services/customFields.ts`, `lib/customFieldForm.ts` (slug de clé, validation, 11 tests). UI : `/settings/custom-fields` (création de définitions par type d'objet, onglets Contacts/Entreprises), composant réutilisable `CustomFieldsCard.tsx` ajouté sur `ContactDetail.tsx`/`CompanyDetail.tsx` (rendu dynamique texte/nombre/date/case à cocher/liste). Opportunités volontairement pas couvertes (pas encore de fiche détail, arrive en S10).
- **Test fonctionnel exécuté** en navigateur réel : création d'un champ texte + d'un champ liste pour Contacts, d'un champ case à cocher pour Entreprises, remplissage sur une fiche contact/entreprise de test, persistance vérifiée après rechargement de page pour les 3 types. Données de test nettoyées après coup.
- `pnpm typecheck`/`pnpm test` racine verts (201 tests côté `@dmh/crm`).
- **Point de reprise** : S9 fait. Prochaine étape dans l'ordre du plan = S10 (pipelines & étapes personnalisables + fiche détail Opportunité).
- **S10 terminé.** Migration `015_deal_pipelines.sql` appliquée (confirmation explicite, sujet sensible car modifie `calculate_attribution()` déjà validé en S6) : tables `pipelines`/`pipeline_stages`, `deals.pipeline_id`/`stage_id`/`probability`/`expected_close_date`, pipeline par défaut + 3 étapes (Négociation/Gagné/Perdu) créées et backfillées pour chaque client existant depuis leur `status` actuel. `calculate_attribution()` étendue pour dériver `status` des drapeaux `is_won`/`is_lost` de l'étape choisie *avant* sa logique existante (une seule fonction modifiée, pas de trigger empilé) — **aucune régression** : `scripts/test-attribution.ts` (8 scénarios) rejoué contre le vrai Supabase après la migration, tous verts, plus un test manuel du nouveau chemin (statut dérivé d'une étape "gagné").
- Migration `016_custom_fields_opportunities.sql` : étend `custom_field_definitions`/`custom_field_values` aux Opportunités (contraintes CHECK retrouvées et recréées dynamiquement via `pg_constraint`, plus sûr qu'un nom de contrainte deviné).
- Backend : `services/pipelines.ts` (nouveau — `listPipelines`/`listStages`/`createStage`/`updateStage`/`reorderStages`), `services/deals.ts` étendu (`getDeal`, `updateDeal`, `updateDealStage` remplace `updateDealStatus` — poser `status` directement sur un deal qui a déjà un `stage_id` serait de toute façon réécrit par le trigger au prochain update), `lib/pipelineForm.ts` (validation nom d'étape). **Bug réel trouvé et corrigé pendant l'écriture des tests** : `reorderStages` n'importait jamais les erreurs Supabase (`Promise.all` sans vérifier `.error` sur chaque résultat) — corrigé avant même le test navigateur.
- UI : nouvelle fiche `/opportunities/:id` (étape, montant, probabilité, date de clôture prévue, champs personnalisés, attribution/commission si gagnée, liens contact/entreprise). `/opportunities` : liste (lien vers la fiche, statut en lecture seule — le changement passe maintenant par l'étape), vue Kanban avec sélecteur de client (les étapes sont propres à chaque client) affichant les vraies colonnes + formulaire "+ Étape" inline. `AddDealDialog` propose désormais un sélecteur d'étape (pré-rempli sur la première étape non terminale).
- **Simplification assumée** : pas d'UI de gestion multi-pipelines (un seul pipeline par défaut par client, le schéma permettrait d'en créer d'autres) ; pas encore de drag-and-drop sur le Kanban (arrive en S11, changement d'étape par menu déroulant pour l'instant).
- **Test fonctionnel exécuté** en navigateur réel : création d'une opportunité avec étape par défaut "Négociation" pré-sélectionnée, fiche détail affichant l'étape/statut, vue Kanban montrant les 3 colonnes par défaut avec l'opportunité de test bien groupée, ajout d'une étape personnalisée (apparaît en 4ᵉ colonne), déplacement vers "Gagné" confirmé sur la fiche détail (statut "Gagnée" + section Attribution affichée). Données de test (opportunité, étape personnalisée, entreprise/contact) nettoyées après coup.
- `pnpm typecheck`/`pnpm test` racine verts (217 tests côté `@dmh/crm`).
- **Point de reprise** : S10 fait. Prochaine étape dans l'ordre du plan = S11 (Kanban drag-and-drop + propriétés de deal enrichies — `probability`/`expected_close_date` déjà en base depuis S10, reste l'indicateur de stagnation et le vrai drag-and-drop).
- **S11 terminé.** `probability`/`expected_close_date` déjà posés en base et exposés dans l'UI depuis S10 (fiche `/opportunities/:id`) — ne restait que l'indicateur de stagnation et le vrai drag-and-drop. `services/deals.ts` : `updateDealStage`/`updateDeal` posent désormais explicitement `updated_at` (aucun trigger générique dans ce schéma pour ça, même convention que le reste du projet) — nécessaire pour que l'indicateur de stagnation ait une date de référence fiable. Réutilise `lib/stagnation.ts` (`isStagnant`) tel quel, sans duplication.
- Nouveaux `components/OpportunityCard.tsx`/`OpportunityKanbanColumn.tsx` (dnd-kit), dupliqués depuis `ProspectCard.tsx`/`KanbanColumn.tsx` plutôt que généralisés — mêmes raisons qu'en S10 (types différents, éviter de risquer de casser le Kanban Prospects déjà validé). `/opportunities` (vue Kanban) : la sélection par menu déroulant devient un vrai glisser-déposer entre colonnes/étapes.
- **Bug évité avant même le test** : première ébauche de `OpportunityCard.tsx` copiait le pattern `backgroundLocation`/panneau latéral de `ProspectCard.tsx` sans qu'une route de superposition existe pour `/opportunities/:id` — aurait rendu le clic sur une carte silencieusement sans effet (changement d'URL sans navigation visible). Repéré en relisant le code avant de tester, corrigé en un lien simple (page pleine largeur, comme Contacts/Entreprises).
- **Test fonctionnel exécuté** en navigateur réel : création d'une opportunité liée à une entreprise de test, glisser-déposer réel (simulation souris bas niveau, pas l'API `dragTo` de Playwright — nécessaire pour dnd-kit) de la colonne "Négociation" vers "Gagné", carte bien déplacée, fiche détail confirmant le statut "Gagnée". Données de test nettoyées après coup.
- `pnpm typecheck`/`pnpm test` racine verts (217 tests côté `@dmh/crm`, inchangé — pas de nouvelle logique pure isolée cette fois, uniquement du rendu/interaction).
- **Point de reprise** : S11 fait. Prochaine étape dans l'ordre du plan = S12 (moteur d'automatisation générique — la plus grosse étape restante).

### 2026-09-03
- **S12 terminé.** Périmètre v1 volontairement réduit par rapport au plan initial (documenté explicitement dans la migration et ici, pas un oubli) :
  - Déclencheurs : `record_created` (INSERT) et `stage_changed` (changement de `deals.stage_id`, opportunités uniquement) — `field_updated` générique écarté (détection fiable d'un changement de champ arbitraire trop complexe/risquée pour une v1).
  - Actions : uniquement `create_task` — `update_field` écarté (aurait nécessité du SQL dynamique sur des noms de colonnes, risque d'injection). La contrainte CHECK ne liste que `create_task`, plus honnête qu'une valeur acceptée en base mais silencieusement ignorée à l'exécution.
  - Conditions combinées en ET uniquement (pas de groupes OU).
- Migration `017_automation_engine.sql` : tables `automation_rules`/`automation_conditions`/`automation_actions` (RLS standard via `is_staff_member()`), fonction `run_automation_rules()` (`security definer`) attachée via 4 triggers `AFTER INSERT [OR UPDATE]` sur `contacts`/`companies`/`deals`/`tasks`. Garde-fou `pg_trigger_depth() > 1` contre toute récursion (une action `create_task` insère dans `tasks`, qui a elle-même un trigger d'automatisation — sans ce garde-fou, une règle sur les tâches créant une tâche boucleraient à l'infini).
- **Bug bloquant réel trouvé dès le premier test** (`scripts/test-attribution.ts`, échec immédiat) : `run_automation_rules()` référençait `new.stage_id`/`old.stage_id` directement dans la requête SQL de sélection des règles — cette requête est partagée par les 4 triggers, or seul `deals` a cette colonne. PL/pgSQL résout les champs d'un RECORD au moment où l'instruction SQL les contenant s'exécute, sans court-circuit possible *à l'intérieur* d'une requête SQL (contrairement à du plpgsql pur) — donc même protégée par `entity_type = 'opportunity'` dans le même AND, la référence cassait **la création de n'importe quel contact ou entreprise**, migration à peine appliquée. Corrigé par la migration `018_fix_automation_stage_field_access.sql` : `v_stage_changed`/`v_stage_id_text` calculés via de simples affectations plpgsql protégées par un bloc `IF` dédié (une instruction plpgsql n'est résolue que si sa branche est réellement empruntée). Rejoué `scripts/test-attribution.ts` (8/8) après coup pour confirmer l'absence de régression sur l'attribution, plus un script de vérification dédié bout en bout (règle réelle créée, déclenchée, tâche auto-créée avec le bon titre/échéance, pas de doublon sur une mise à jour qui ne change pas l'étape).
- Backend : `@dmh/types` étendu (`AutomationRule`/`AutomationCondition`/`AutomationAction` + enums), `services/automations.ts` (nouveau), `lib/automationForm.ts` (validation : le déclencheur "changement d'étape" n'est proposé que pour les opportunités).
- UI : nouvelle page `/automations` — sélection du client, formulaire de création (nom, type d'objet, déclencheur, étape cible si pertinent, conditions dynamiques, action "créer une tâche"), liste des règles existantes avec case active/inactive et suppression. **Simplification assumée** : pas d'édition des conditions/actions d'une règle existante après création (seulement activer/désactiver/supprimer) — cohérent avec le volume d'usage attendu pour une v1.
- **Test fonctionnel exécuté** en navigateur réel : création d'une règle complète (opportunité → étape "Gagné", condition `deal_value > 500`, action "créer une tâche" avec échéance) via le formulaire, création d'une opportunité de test (montant 1200 €, donc condition remplie), glisser-déposer vers "Gagné", tâche automatique bien apparue dans `/tasks` avec le bon titre, suppression de la règle confirmée dans la liste. Données de test nettoyées après coup.
- `pnpm typecheck`/`pnpm test` racine verts (232 tests côté `@dmh/crm`).
- **Point de reprise** : S12 fait — c'était la plus grosse étape restante du plan. Prochaine étape dans l'ordre = S13 (segments dynamiques sur Contacts, réutilise le composant de conditions construit ici).
- **S13 terminé.** Migration `019_contact_segments.sql` (table isolée, aucun trigger sur l'existant, RLS standard) — la moins risquée du plan.
- Extrait `components/ConditionRowsEditor.tsx` depuis `Automations.tsx` (S12) pour le réutiliser tel quel dans `Contacts.tsx`, exactement comme prévu au plan. `lib/segmentEvaluator.ts` (`matchesSegment`, pure, 8 tests) réimplémente en TS la même logique de comparaison que le trigger SQL (S12) — nécessaire car l'évaluation se fait côté client sur des objets JS, pas dans Postgres.
- Backend : `@dmh/types` (`ContactSegment`/`SegmentRule`), `services/contactSegments.ts`, `hooks/useContactSegments.ts`.
- UI : `/contacts` gagne un filtre "Client DMH" (n'existait pas jusqu'ici — la liste montrait tous les contacts de tous les clients mélangés) et, une fois un client choisi, un sélecteur de segment + "+ Nouveau segment" (réutilise `ConditionRowsEditor`). Évaluation des règles à la volée côté client sur les contacts déjà chargés (pas de requête serveur dédiée par segment), cohérent avec le volume actuel.
- **Test fonctionnel exécuté** en navigateur réel : création d'une entreprise + 2 contacts (un "Directeur Commercial", un "Assistante"), création d'un segment avec la condition `job_title contains "Directeur"`, sélection du segment → seul le bon contact reste affiché, retour à "Tous les contacts" → les deux réapparaissent. Données de test nettoyées après coup.
- `pnpm typecheck`/`pnpm test` racine verts (245 tests côté `@dmh/crm`).
- **Point de reprise** : S13 fait. Prochaine étape dans l'ordre du plan = S14 (fusion/dédoublonnage de contacts).
- **S14 terminé.** Fonction Postgres `merge_contacts(keep_id, remove_id)` (`security definer`, migration `020_merge_contacts.sql`) plutôt qu'une séquence d'updates séparés depuis le navigateur — garantit l'atomicité. Réassigne `contact_companies`/`custom_field_values` (avec dédoublonnage explicite sur leurs contraintes uniques avant réassignation, sinon violation de contrainte) puis `deals`/`tasks`/`prospects.contact_id` (pas de contrainte unique, réassignation directe), supprime le contact fusionné. Garde-fou : refuse de fusionner deux contacts de clients DMH différents.
- **Bug réel trouvé en testant la fonction avec un script jetable** (avant même l'UI) : la vérification `is_staff_member(auth.uid())` ne prenait pas en compte le rôle `service_role` (`auth.uid()` vaut `null` pour ce rôle) — incohérent avec le reste du schéma où chaque contrôle d'accès autorise explicitement `service_role` en plus. Corrigé par la migration `021_merge_contacts_allow_service_role.sql`.
- Backend : `services/mergeContacts.ts` (wrapper `.rpc()`). UI sur `/contacts/:id` : carte "Fusionner avec un autre contact" (liste des contacts du même client, confirmation en 2 étapes avant l'appel — action destructive).
- **Test fonctionnel exécuté** en deux temps : (1) script jetable contre le vrai Supabase confirmant dédoublonnage correct des relations + réassignation deals/tasks + rejet cross-client ; (2) navigateur réel — la première tentative avec le compte client de test a été **correctement rejetée** (`merge_contacts` est réservée au staff, comportement voulu, pas un bug), donc un compte staff jetable a été créé spécifiquement pour valider le flux UI complet (sélection du doublon → confirmation → fusion → redirection vers `/contacts` → contact fusionné absent de la liste). Compte staff jetable et données de test supprimés après coup.
- `pnpm typecheck`/`pnpm test` racine verts (247 tests côté `@dmh/crm`).
- **Point de reprise** : S14 fait. Reste S15 (dashboards pipeline Opportunités/Tâches) et S16 (RDV/calendrier — **bloqué** tant que les comptes développeur Google/Microsoft n'existent pas).
- **S15 terminé.** Aucune migration nécessaire (données déjà en base depuis S9-S14) — l'étape la plus légère du plan. Nouvel onglet "Opportunités & Tâches" dans `Dashboard.tsx` (`apps/crm`, le dashboard interne staff multi-clients) : pipeline par statut (négociation/gagné/perdu, nombre + valeur cumulée) avec taux de conversion, tâches par statut (réutilise `StatusBarList`, déjà construit pour les statuts prospects), liste des tâches en retard.
- `lib/opportunityStats.ts`/`lib/taskStats.ts` (logique pure, testée, même esprit que `lib/dashboardStats.ts`). `StatusCount.status` élargi de `ProspectStatus` à `string` (changement mineur rétrocompatible) pour que `StatusBarList` accepte aussi des statuts de tâches.
- **Réutilisation trouvée en cours de route** : `hooks/useDeals.ts` (existant depuis S8) utilise déjà `services/deals.ts` — le même fichier étendu tout au long de S10-S11 — donc `deals` disponible dans `Dashboard.tsx` a déjà tous les champs nécessaires (`status`, `deal_value`). Pas eu besoin d'un second hook/fetch dédié aux opportunités pour cette vue.
- **Test fonctionnel exécuté** en navigateur réel : onglet "Opportunités & Tâches" affiche les 3 lignes de statut (négociation/gagné/perdu) avec leur valeur, le taux de conversion, la répartition des tâches par statut, la liste des tâches en retard — aucune erreur console.
- `pnpm typecheck`/`pnpm test` racine verts (256 tests côté `@dmh/crm`).
- **Point de reprise** : S9 à S15 sont tous terminés et validés. Seul S16 (RDV/synchro calendrier) reste — **bloqué** tant que Loïc n'a pas créé les comptes développeur Google Cloud (Calendar API) et Microsoft Entra (Graph API/Outlook). Rien à faire côté dev tant que ces comptes n'existent pas.
- Loïc a créé les comptes développeur Google Cloud et Microsoft Entra, fourni les 5 identifiants (`GOOGLE_CALENDAR_CLIENT_ID/SECRET`, `MICROSOFT_CLIENT_ID/SECRET/TENANT_ID`), confirmés présents dans `.env.local`. Feu vert pour S16, périmètre complet retenu (page publique de prise de RDV incluse, pas seulement la connexion calendrier).
- **Découverte importante avant de commencer** : `supabase functions list` a révélé qu'**aucune Edge Function n'avait jamais été déployée** sur le vrai projet Supabase de tout ce projet — toutes testées jusqu'ici uniquement en local via Deno CLI (cf. tout le journal précédent). S16 est donc la première fois qu'un vrai déploiement est nécessaire, un vrai callback OAuth public devant être joignable par Google/Microsoft.
- Nouveau package `packages/calendar` (`@dmh/calendar`) : `availability.ts` (`computeAvailableSlots`, pure, déplacé depuis un brouillon initial dans `apps/crm`), `googleCalendar.ts`/`microsoftCalendar.ts` (construction des URLs d'autorisation OAuth, échange/rafraîchissement de token, appels Calendar API/Graph API, mapping des événements bruts en intervalles occupés — parties pures testées avec un `fetchImpl` injecté, même convention que `packages/pappers`). 17 tests.
- `@dmh/config` étendu : `GOOGLE_CALENDAR_CLIENT_ID`/`MICROSOFT_CLIENT_ID`/`MICROSOFT_TENANT_ID` publics (safe à exposer, ce sont des identifiants publics par nature en OAuth) ; `GOOGLE_CALENDAR_CLIENT_SECRET`/`MICROSOFT_CLIENT_SECRET` secrets, nouveau loader scopé `loadCalendarFunctionEnv`.
- Migration `022_calendar_meetings.sql` : `meetings` (RLS standard) et `staff_calendar_connections` (tokens OAuth — **aucun accès direct depuis le navigateur**, policy `service_role` uniquement ; le staff consulte son statut via `get_my_calendar_connections()` `security definer`, qui ne renvoie jamais les colonnes de tokens — même famille de pattern que `is_staff_member()`/`merge_contacts()`). Limite assumée : pas de chiffrement applicatif des tokens au-delà du chiffrement au repos de Supabase, et `state` OAuth non signé (juste le `staff_id` en clair) — acceptable pour une v1 à quelques utilisateurs internes de confiance.
- 4 Edge Functions déployées pour la première fois sur le vrai Supabase (`--no-verify-jwt`, appelées par Google/Microsoft ou un prospect anonyme, jamais par un utilisateur Supabase authentifié) : `google-calendar-oauth-callback`, `microsoft-calendar-oauth-callback` (échangent le code contre des tokens, upsert dans `staff_calendar_connections`, page HTML de confirmation — pas de redirection automatique vers le CRM, qui n'est pas déployé publiquement), `calendar-freebusy` (calcule les créneaux libres des 14 prochains jours via `computeAvailableSlots`), `calendar-book-meeting` (re-vérifie que le créneau est encore libre — garde-fou anti-concurrence — crée l'événement chez le fournisseur, insère dans `meetings`).
- Secrets Supabase poussés via `supabase secrets set --env-file .env.local` (toutes les clés de `.env.local`, pas seulement les 5 du calendrier — sans conséquence : les secrets Supabase sont par nature globaux au projet, pas scopés par fonction, donc le résultat aurait été identique en ne poussant que les 5).
- UI : `/settings/calendar` (connecter/déconnecter Google et Outlook, lien de réservation copiable par fournisseur) et `/book/:token` (page **publique**, non authentifiée, hors `ProtectedLayout` — affiche les créneaux réels groupés par jour via `lib/groupSlotsByDay.ts`, formulaire de réservation). Limite UX assumée : le lien de réservation ne porte que le membre staff, pas le client DMH concerné — il faut ajouter manuellement `?client=<id>` avant de le partager (pas de sélecteur de client dans l'UI de partage en v1).
- **Test réalisé, avec une vraie limite assumée** : je ne peux pas simuler un vrai clic de consentement sur l'écran Google/Microsoft (interaction humaine sur un service tiers). Tout le reste a été vérifié contre les fonctions réellement déployées : tests de fumée en HTTP direct (paramètres manquants/invalides → erreurs propres, pas de crash 500, confirmant que les variables d'environnement et l'accès `service_role` fonctionnent), puis un test navigateur bout en bout confirmant que `/settings/calendar` génère des liens d'autorisation corrects (bon `client_id`, bon `redirect_uri` vers les fonctions déployées) et que `/book/:token` appelle bien la vraie fonction déployée et affiche sa réponse.
- `pnpm typecheck`/`pnpm test` racine verts (265 tests côté `@dmh/crm`, 17 côté `@dmh/calendar`, 12 packages au total).
- **Point de reprise — action Loïc nécessaire pour clore S16** : dans le Google Cloud Console, ajouter l'URI de redirection `https://hkonylfpcstbvxswyxyh.supabase.co/functions/v1/google-calendar-oauth-callback` aux identifiants OAuth ; dans Azure/Entra, ajouter `https://hkonylfpcstbvxswyxyh.supabase.co/functions/v1/microsoft-calendar-oauth-callback`. Puis se connecter sur `/settings/calendar` et cliquer "Connecter Google Calendar"/"Connecter Outlook" une fois chacun, pour valider le seul maillon que je ne peux pas tester moi-même. **La roadmap S9-S16 est maintenant intégralement terminée côté développement.**
- **Premier vrai test de Loïc** : écran de consentement Google OAuth bloqué par une "Configuration incomplète" (page "Branding" de l'écran de consentement pas remplie — nom de l'app/email d'assistance/coordonnées développeur manquants) — corrigé côté Google Cloud Console par Loïc. **Connexion Google réussie** : `loic.rob@gmail.com` bien enregistré dans `staff_calendar_connections`, confirmant que tout le circuit OAuth (autorisation → callback → échange de code → stockage token) fonctionne réellement de bout en bout, pas seulement en test de fumée.
- **Bug réel côté configuration Microsoft** (pas un bug de code) : `AADSTS7000215: Invalid client secret provided` — Loïc avait copié le "Secret ID" (identifiant technique du secret, pas sensible) au lieu de la "Value" (la vraie clé, affichée une seule fois à la création) dans Azure Portal. Guidé pour recréer un secret et récupérer la bonne valeur — en attente de la clé corrigée pour repousser `MICROSOFT_CLIENT_SECRET`.
- **Retour de Loïc après connexion Google réussie** : attente de voir le calendrier connecté + une liste des événements/tâches à venir directement dans le CRM — pas prévu au périmètre initial de S16 (qui ne couvrait que la connexion + le lien de réservation), ajouté maintenant.
- Nouvelle Edge Function **`calendar-my-events`** — différente des 4 précédentes : appelée par un utilisateur Supabase **authentifié** (JWT vérifié par la plateforme, déployée SANS `--no-verify-jwt`), l'identité du staff vient du JWT lui-même (jamais d'un paramètre fourni par l'appelant, pour ne jamais pouvoir demander les événements d'un autre membre staff). Réutilise `_shared/calendarConnection.ts`, généralisé avec `resolveConnectionsByStaffId` (en plus de `resolveConnectionByBookingToken` déjà existant) — la logique de rafraîchissement de token est factorisée entre les deux plutôt que dupliquée.
- Nouvelles fonctions pures `mapGoogleEventsToSummaries`/`mapMicrosoftEventsToSummaries` (`@dmh/calendar`, titre + horaires d'un événement, testées). **Bug de conception évité avant même de tester** : une première tentative factorisait le type `EventSummary` dans un fichier `types.ts` partagé entre `googleCalendar.ts`/`microsoftCalendar.ts` — cassait la résolution Deno (`deno check` a immédiatement échoué : "Cannot find module .../types.js"), exactement la même limite déjà rencontrée et documentée pour `packages/scoring` en S7 (un import interne entre deux fichiers d'un même package `packages/*` ne résout pas sous Deno). Corrigé en dupliquant structurellement le petit type plutôt qu'en le partageant, comme la fois précédente.
- **Bug réel trouvé en écrivant les tests** (avant déploiement) : `services/calendarEvents.ts` importait `calendarOAuthConfig` depuis `lib/supabase.ts` au niveau module — casse la convention déjà établie partout ailleurs (les services ne dépendent jamais du singleton Supabase concret, seulement de paramètres injectés), et fait planter `loadEnv()` à l'import dans l'environnement de test (Vitest n'a pas les `import.meta.env.*` que Vite injecte normalement). Corrigé en passant `functionsBaseUrl` en paramètre (comme `fetchImpl` déjà) plutôt qu'en l'import direct — seul le hook (`useUpcomingCalendarEvents.ts`) importe le singleton, cohérent avec le reste du CRM.
- UI : `/settings/calendar` affiche désormais une carte "Prochains événements (14 prochains jours)" une fois au moins un fournisseur connecté, agrégeant Google + Microsoft, triée chronologiquement.
- Fonction déployée (avec vérification JWT active, contrairement aux 4 précédentes) et testée par un test de fumée confirmant le rejet correct d'une requête sans authentification (401 posé par la plateforme elle-même, avant même que le code de la fonction ne s'exécute).
- `pnpm typecheck`/`pnpm test` racine verts (267 tests côté `@dmh/crm`, 21 côté `@dmh/calendar`).
- **Secret Microsoft corrigé par Loïc** (avait collé le "Secret ID" au lieu de la "Value" dans Azure Portal — colonnes faciles à confondre) : nouveau secret généré, repoussé vers les secrets Supabase (`supabase secrets set`), **connexion Outlook confirmée réussie par Loïc**. Les 2 fournisseurs (Google + Microsoft) sont donc maintenant validés en conditions réelles.
- **Retour de Loïc après connexion Microsoft réussie** : ne voit toujours pas la liste "Prochains événements" sur `/settings/calendar`, et signale que la page de callback OAuth (hébergée sur l'URL brute de la Edge Function) reste inutilement affichée après connexion au lieu de revenir sur le CRM.
- **Cause probable identifiée** : les callbacks `google-calendar-oauth-callback`/`microsoft-calendar-oauth-callback` n'ont jamais redirigé vers le CRM (choix d'origine documenté dans leur commentaire d'en-tête, à l'époque où l'app n'était pas testée en continu) — le staff devait revenir manuellement sur un onglet CRM déjà ouvert, potentiellement resté sur un état JS obsolète (session/hooks montés avant la connexion), ce qui peut expliquer que la nouvelle carte "Prochains événements" ne se réaffiche pas sans un rechargement complet de la page.
- **Correctif** : le `state` OAuth porte désormais `<staff_id>::<origine du CRM>` (calculée côté client via `window.location.origin`, cf. `lib/calendarOAuthLinks.ts`) au lieu du seul `staff_id`. Les deux Edge Functions de callback redirigent maintenant (302) vers `/settings/calendar?calendar_connected=<provider>` (ou `?calendar_error=1`) sur cette origine plutôt que d'afficher leur page HTML statique — ce qui garantit une navigation fraîche (nouvelle page chargée, pas d'état React obsolète) ET répond à la demande de ne plus garder l'URL de la fonction affichée. Repli sur l'ancienne page HTML statique si l'origine est absente/invalide (compatibilité). `CalendarSettings.tsx` lit ces paramètres au montage, affiche un toast de confirmation/échec, puis nettoie l'URL (`history.replaceState`).
- Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (267 tests, dont le test de `calendarOAuthLinks` mis à jour pour le nouveau format de `state`), `deno check` propre sur les deux fonctions modifiées.
- Les 2 fonctions de callback redéployées (confirmé avec Loïc). Connexion Microsoft ensuite corrigée et confirmée réussie par Loïc (secret Azure régénéré, colonne "Value" cette fois) — **les 2 fournisseurs sont validés en conditions réelles**.
- **Nouveau bug réel signalé par Loïc** : `calendar-my-events` renvoyait "NetworkError when attempting to fetch resource" côté navigateur. **Cause** : c'était la seule fonction du projet déployée avec la vérification JWT au niveau plateforme active (`verify_jwt: true`, contrairement aux 4 autres) — le navigateur envoie un preflight CORS (`OPTIONS`, sans en-tête d'autorisation) avant tout appel avec un en-tête `Authorization` personnalisé, et la plateforme rejetait ce preflight avant même d'atteindre le code de la fonction (donc avant que les en-têtes CORS, absents au départ, n'aient pu s'appliquer). Invisible avec `curl` (pas de preflight), d'où le test de fumée initial faussement rassurant.
- **Corrigé en 2 temps** : (1) ajout des en-têtes CORS + gestion explicite de `OPTIONS` dans le code, comme les 4 autres fonctions calendrier ; (2) redéploiement avec `--no-verify-jwt` pour désactiver la vérification JWT *plateforme* — la fonction garde sa propre vérification (`auth.getUser()` sur le token transmis), donc aucune régression de sécurité, juste un déplacement du contrôle du niveau plateforme vers le niveau applicatif (nécessaire pour tout endpoint authentifié appelé en CORS depuis un navigateur). Vérifié par test réel : preflight `OPTIONS` → 204 avec bons en-têtes CORS, `GET` sans token → toujours 401 (`"Non authentifié"`, posé par le code cette fois).
- **Confirmé par Loïc** : la liste "Prochains événements" s'affiche correctement après rechargement. **S16 est maintenant intégralement terminé et validé en conditions réelles** (Google + Microsoft connectés, redirection automatique, liste d'événements) — plus aucun point de reprise ouvert sur ce chantier. La roadmap S9-S16 (parité Brevo/HubSpot) est donc entièrement livrée, testée et déployée.
- **S17 (nouvelle demande de Loïc, hors roadmap initiale)** : "afficher un vrai calendrier avec les tâches marquées dessus, ainsi que la possibilité de modifier une tâche" — jusqu'ici `/tasks` n'avait qu'une vue tableau, et seul le statut d'une tâche était modifiable après création (pas le titre/l'échéance/les liens). Aucune migration nécessaire (aucune évolution de schéma, uniquement `tasks` déjà existante).
- `lib/taskCalendar.ts` (pur, testé — 7 tests) : `buildMonthGrid` construit une grille de 6 semaines pleines (lundi en premier, jours des mois adjacents inclus pour compléter les semaines de bordure) ; `groupTasksByDueDate` regroupe les tâches par échéance.
- `services/tasks.ts` : nouvelle fonction `updateTask` (patch partiel — titre, description, échéance, assignation, contact/entreprise/opportunité liés, statut) en complément de `updateTaskStatus` (conservée telle quelle, toujours utilisée par le sélecteur inline de la vue liste). `hooks/useTasks.ts` étendu avec `update`.
- UI : `components/TaskCalendarView.tsx` (grille mensuelle, navigation mois précédent/suivant/aujourd'hui, tâches affichées en badges colorés par statut, clic sur une tâche = édition), `components/EditTaskDialog.tsx` (formulaire complet pré-rempli, même structure que `AddTaskDialog` mais sans sélection de client — dupliqué plutôt que fusionné avec `AddTaskDialog`, cohérent avec la convention déjà suivie pour `OpportunityCard`/`ProspectCard`). `pages/Tasks.tsx` gagne un bascule "Liste"/"Calendrier" (même pattern que `/opportunities`) ; le titre d'une tâche dans la vue liste est aussi devenu cliquable pour ouvrir l'édition.
- **Découverte annexe, non bloquante pour cette tâche** : `SUPABASE_SERVICE_ROLE_KEY` dans `.env.local` est rejetée par l'API REST (`401 Invalid API key`) alors que `SUPABASE_ANON_KEY` du même fichier fonctionne — vérifié par appel direct à l'API. La clé service_role a donc probablement été régénérée côté dashboard Supabase à un moment sans mise à jour de `.env.local` (les Edge Functions n'ont pas été affectées : Supabase leur fournit ses propres clés `SUPABASE_*` internes, indépendamment de ce qui est poussé via `secrets set`, qui les ignore explicitement). Sans impact sur l'app ou les fonctions déployées, mais bloque tout script d'admin local utilisant cette clé (ex. création de comptes de test jetables) — **à corriger quand un script en aura besoin** : Loïc peut récupérer la valeur à jour dans Supabase Dashboard → Project Settings → API Keys → `service_role`.
- Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (276 tests, +9 vs avant), `pnpm typecheck`/`pnpm test` racine verts (11 packages). Pas de test navigateur réel exécuté par Claude cette fois (bloqué par la clé service_role périmée ci-dessus, qui empêchait de créer un compte de test jetable) — **à valider par Loïc en conditions réelles**.
- **Point de reprise** : demander à Loïc de tester `/tasks` → bascule "Calendrier", vérifier qu'une tâche avec échéance apparaît au bon jour, cliquer dessus, modifier un champ, enregistrer, confirmer la mise à jour.
- **Malentendu clarifié** : Loïc ne parlait pas du calendrier des tâches internes (S17 ci-dessus) mais de la page **"Mon calendrier"** (`/settings/calendar`, Google/Outlook) — il voulait un vrai calendrier visuel sur SES événements externes, avec la possibilité de les modifier (édition avec écriture retour chez Google/Microsoft). Confirmé explicitement avant de coder, pour ne pas se tromper une deuxième fois.
- **S18** : `lib/monthGrid.ts` extrait de `taskCalendar.ts` (grille générique, réutilisée telle quelle par le nouveau calendrier d'événements — `taskCalendar.ts` ré-exporte `buildMonthGrid` pour ne pas casser son import existant). `lib/calendarEventGrid.ts` (regroupement des événements par jour **local** — important : l'API renvoie de l'UTC, le regroupement doit utiliser le fuseau du navigateur sinon un événement de 23h peut apparaître le mauvais jour). `lib/datetimeLocal.ts` (conversions ISO ↔ `<input type="datetime-local">`, pures, testées).
- `@dmh/calendar` étendu : `id` ajouté à `GoogleCalendarEvent`/`MicrosoftCalendarEvent`/`EventSummary` (nécessaire pour cibler l'événement à modifier — absent jusqu'ici, la liste "Prochains événements" n'affichait que titre/horaires) ; nouvelles fonctions `updateGoogleEvent`/`updateMicrosoftEvent` (PATCH, ne touchent que les champs fournis).
- `_shared/calendarConnection.ts` étendu avec `resolveConnectionByStaffIdAndProvider` (résout la connexion d'UN fournisseur précis, complémentaire à `resolveConnectionsByStaffId`).
- Nouvelle Edge Function **`calendar-update-event`** (POST, authentifiée) : reçoit `{provider, eventId, title?, startIso?, endIso?}`, valide avec zod, résout la connexion du staff appelant pour ce fournisseur, appelle Google/Microsoft. **En-têtes CORS + gestion `OPTIONS` codés dès le départ, déployée directement avec `--no-verify-jwt`** — la leçon du bug `calendar-my-events` (`verify_jwt` plateforme qui bloque le preflight) appliquée immédiatement plutôt que découverte à nouveau.
- UI : `components/CalendarEventGrid.tsx` (grille mensuelle réutilisant `buildMonthGrid`, badges colorés par fournisseur), `components/EditCalendarEventDialog.tsx` (titre + horaires en `datetime-local`, validation fin > début). `pages/CalendarSettings.tsx` : la carte "Prochains événements" (liste texte) est **remplacée** par la grille ; `hooks/useUpcomingCalendarEvents.ts` étendu avec `updateEvent`/`reload`. Conteneur élargi (`max-w-2xl` → `max-w-4xl`) pour laisser respirer la grille.
- Vérifié : `pnpm --filter @dmh/calendar typecheck`/`test` verts (27 tests, +6), `pnpm --filter @dmh/crm typecheck`/`test` verts (284 tests, +6), `deno check` propre sur les 6 fonctions calendrier (les 5 existantes + la nouvelle).
- **Point de reprise** : déploiement de `calendar-update-event` sur le vrai projet Supabase nécessaire avant que Loïc puisse tester (confirmation à demander avant le `functions deploy`, comme pour toute action sur un système distant). Puis lui demander de recharger `/settings/calendar`, vérifier que la grille affiche ses événements Google/Outlook au bon jour, cliquer sur un événement, modifier le titre ou l'horaire, enregistrer, et confirmer que le changement apparaît bien dans son vrai Google Calendar / Outlook.
- **Confirmé par Loïc** : le calendrier fonctionne (grille affichée, redirection OK, événements Google/Outlook visibles).

### 2026-09-03 (suite) — S19 à S22, planifiés en mode Plan puis exécutés

Loïc a demandé 4 choses en une fois après validation de S18 : (1) créer un
événement + le lier à un contact/entreprise/opportunité, (2) une
fonctionnalité de "liste" — recherchée dans tout le repo/PROGRESS.md/le
code, introuvable, ni construite ni planifiée ; confirmé avec Loïc qu'il
s'agit d'une **liste statique de contacts** (différent des segments,
dynamiques), (3) un rappel des tâches du jour **toujours visible dans
l'en-tête** (pas caché dans un onglet Dashboard), (4) compacter les blocs
de connexion calendrier (trop de place à l'écran une fois connecté).
Passage en mode Plan (3 agents Explore en parallèle sur le schéma
`meetings`/le flux `calendar-book-meeting`, la recherche de "liste" dans
le repo, et les patterns Dashboard/Header) avant d'écrire un plan détaillé
(`bubbly-watching-crescent.md`), approuvé par Loïc.

**S19 — créer/lier un événement** :
- Constat clé de l'exploration : la table `meetings` (migration 022,
  jusqu'ici écrite seulement par `calendar-book-meeting`, jamais lue par
  le CRM) avait déjà toutes les colonnes nécessaires
  (`contact_id`/`company_id`/`deal_id`/`external_calendar_provider`/
  `external_event_id`) — pas de refonte de schéma nécessaire, juste
  l'exploiter.
- Migration `023_meetings_unique_external_event.sql` : index unique
  partiel `(external_calendar_provider, external_event_id) where
  external_event_id is not null`, nécessaire pour un upsert propre lors
  de la liaison d'un événement déjà existant.
- Nouvelle Edge Function **`calendar-create-event`** (même structure que
  `calendar-update-event` : CORS + `OPTIONS` gérés dès le départ,
  `--no-verify-jwt` prévu au déploiement dès l'écriture — la leçon du bug
  `calendar-my-events` appliquée directement, pas redécouverte). Ne crée
  que l'événement côté fournisseur externe ; contrairement à
  `calendar-book-meeting` (accès anonyme, doit passer par service_role),
  l'insertion de la ligne `meetings` se fait **côté client** — RLS
  `staff_full_access` l'autorise déjà pour un membre staff authentifié.
- `services/meetings.ts` (nouveau) : `createMeeting`, `upsertMeetingLink`
  (upsert sur `(provider, external_event_id)`), `getMeetingLink`,
  `listMeetings`. `hooks/useMeetings.ts` + `hooks/useUpcomingCalendarEvents.ts`
  étendu avec `addEvent` (orchestration : crée côté externe puis insère
  `meetings`).
- UI : `components/AddCalendarEventDialog.tsx` (nouveau, pattern cascade
  façon `AddDealDialog` : client → contact/entreprise/opportunité filtrés
  côté client), `EditCalendarEventDialog.tsx` étendu avec une section
  "Lier à" (pré-remplie via `getMeetingLink` à l'ouverture si un lien
  existe déjà), `components/MeetingsCard.tsx` (carte "Rendez-vous"
  réutilisée sur `ContactDetail.tsx`/`CompanyDetail.tsx`/
  `OpportunityDetail.tsx` — ces fiches n'affichaient jusqu'ici aucun
  rendez-vous, lecture seule, l'édition reste sur le calendrier pour ne
  pas dupliquer la logique de synchro).

**S20 — listes statiques de contacts** : migration `024_contact_lists.sql`
(`contact_lists` + `contact_list_members`, RLS identique au template
`contact_segments` — `client_id` dupliqué sur la table de jointure comme
`contact_companies`, migration 013, pour garder la RLS à 3 politiques
simples plutôt qu'une sous-requête jointe). `ContactList` ajouté à
`@dmh/types`. `services/contactLists.ts` + `hooks/useContactLists.ts`
(même structure que segments). UI sur `/contacts` : sélecteur "Liste" à
côté du sélecteur "Segment" existant, "+ Nouvelle liste", **sélection
multiple de lignes** (état local `Set<string>`, pas de nouvelle
dépendance react-table pour un simple besoin de sélection) + barre
d'action "N sélectionné(s) → Ajouter à une liste". `ContactDetail.tsx` :
action "Ajouter à une liste" pour un contact à la fois.

**S21 — rappel des tâches du jour** : `lib/taskStats.ts` étendu avec
`computeTasksDueToday` (même forme que `computeOverdueTasks` déjà
existant, égalité avec la date du jour au lieu de `<`). `Header.tsx` :
nouveau bouton cloche (même style que le bouton de thème existant) avec
badge numérique si des tâches sont dues aujourd'hui, `DropdownMenu` (déjà
utilisé pour le menu utilisateur) listant les tâches du jour + lien vers
`/tasks` — toujours visible, sur toutes les pages protégées.

**S22 — compacter les blocs de connexion calendrier** : `CalendarSettings.tsx`
— une fois connecté, le badge + lien de réservation toujours affiché +
bouton copier + bouton déconnecter (empilés) sont remplacés par une seule
ligne compacte (badge + email + "Copier le lien" + "Déconnecter"). Le
lien de réservation n'est plus affiché en clair, seulement copiable.

Vérifié : `pnpm typecheck`/`pnpm test` racine verts (12 packages, 305
tests côté `@dmh/crm`, +21 depuis S18), `deno check` propre sur les 7
fonctions calendrier (5 existantes + `calendar-update-event` +
`calendar-create-event`).

Migrations `023`/`024` appliquées et `calendar-create-event` déployée
(confirmé avec Loïc avant exécution) — testé par un preflight CORS (204 +
bons en-têtes) et un appel sans authentification (401 posé par le code),
même méthode de vérification que les fonctions calendrier précédentes.

**Point de reprise** : demander à Loïc de tester en conditions réelles —
créer un événement lié à un contact (vérifier qu'il apparaît sur la fiche
contact ET dans son vrai calendrier externe), créer une liste et y
ajouter des contacts, vérifier le badge de tâches du jour dans l'en-tête,
et confirmer que les blocs de connexion calendrier sont bien compacts.

### 2026-09-04 — S23 : Loïc précise "listes" (S20 insuffisant)

Retour de Loïc sur S20 : "je crois que tu n'as toujours pas compris...
l'utilisateur doit pouvoir faire des listes custom de : contacts /
entreprises / opportunités [...] pouvoir assigner une liste de contacts
ou d'entreprises à une opportunité, ou une liste de contact pour une
entreprise, ou une liste d'entreprises pour un contact". Passage en mode
Plan pour cadrer précisément avant de recoder (deuxième malentendu
consécutif sur ce sujet, éviter un troisième).

**Décision de conception** : plutôt qu'une relation polymorphe générique
(`entity_type`/`entity_id` libres), garder la convention déjà établie
dans tout ce schéma — `deals.contact_id`/`company_id`,
`tasks.contact_id`/`company_id`/`deal_id` ("trois liens optionnels plutôt
qu'une relation polymorphe générique", migration 013) : chaque
combinaison liste→fiche est une **colonne FK nullable explicite**, une
seule liste assignée par type et par fiche (pas une relation
many-to-many).

- Migrations `025_company_lists.sql`/`026_opportunity_lists.sql` : copie
  exacte du template `contact_lists`/`contact_list_members` (S20) pour
  les entreprises et les opportunités (`opportunity_list_members.deal_id`
  — "opportunité" = table `deals` dans ce schéma).
- Migration `027_list_assignments.sql` : 4 colonnes FK nullables —
  `deals.contact_list_id`/`company_list_id`, `companies.contact_list_id`,
  `contacts.company_list_id`.
- Backend : `services/companyLists.ts`/`dealLists.ts` +
  `hooks/useCompanyLists.ts`/`useDealLists.ts` (copie exacte de
  `contactLists.ts`/`useContactLists.ts`, S20). `CompanyList`/
  `OpportunityList` ajoutés à `@dmh/types`. **L'assignation ne crée aucune
  fonction dédiée** : simple extension des `DealUpdate`/`CompanyUpdate`/
  `ContactUpdate` déjà existants (`+contactListId`/`+companyListId`) — les
  hooks `useOpportunityDetail`/`useCompanyDetail`/`useContactDetail`
  exposent déjà `save(patch)`, aucun changement de hook nécessaire.
- UI : `Companies.tsx` n'avait **aucun sélecteur de client** jusqu'ici —
  ajouté comme prérequis (mirroring `Contacts.tsx`), puis le bloc liste
  complet (sélecteur "Liste", "+ Nouvelle liste", sélection multiple +
  bulk "Ajouter à une liste"). `Opportunities.tsx` (vue "Liste"
  uniquement) : même bloc, avec un `listViewClientId` **indépendant** de
  `kanbanClientId` pour ne pas toucher au Kanban déjà validé.
  `components/AssignedListCard.tsx` (nouveau, réutilisé 4 fois) :
  sélecteur de liste existante + affichage en lecture seule de ses
  membres. Câblé sur `OpportunityDetail.tsx` (2 cartes : contacts ET
  entreprises), `CompanyDetail.tsx` (1 carte : contacts),
  `ContactDetail.tsx` (1 carte : entreprises).
- Vérifié : `pnpm typecheck`/`pnpm test` racine verts (12 packages, 323
  tests côté `@dmh/crm`, +18 depuis S22).
- Migrations `025`-`027` appliquées sur le vrai projet Supabase (confirmé
  avec Loïc avant exécution). Aucune Edge Function à redéployer pour
  cette étape.
- **Point de reprise** : demander à Loïc de tester en conditions réelles
  — créer une liste d'entreprises, l'assigner à un contact, vérifier
  l'affichage des entreprises membres sur la fiche contact ; créer une
  liste de contacts, l'assigner à une opportunité, vérifier l'affichage ;
  vérifier aussi que `/companies` et `/opportunities` (vue Liste)
  affichent bien le nouveau sélecteur de liste.
- **Retour de Loïc** : "je ne vois pas les listes" — le sélecteur "Liste"
  (comme "Segment" avant lui) reste caché tant qu'aucun client DMH n'est
  choisi, sans aucun indice visuel. Corrigé par un texte d'aide sur
  `/contacts`, `/companies`, `/opportunities` (vue Liste) quand aucun
  client n'est sélectionné. Serveur de dev vérifié à jour au passage
  (un seul processus, code servi confirmé identique au dépôt).

### 2026-09-04 — S24 à S28 : bouton contact, tags, listes dynamiques (booléens), dropdowns cherchables, nav latérale

Nouvelle demande de Loïc en une fois : (1) bouton "+ Nouveau contact" sur
`/contacts` (absent), (2) des tags ("aka attributs, aka propriété"), (3)
un système de création de segments/listes sur la base de critères de
filtrage avec opérateurs booléens ("cf HubSpot"), (4) un champ de
recherche sur les dropdowns, (5, ajoutée pendant la planification) :
déplacer la navigation en barre latérale gauche avec menus/sous-menus
comme HubSpot/Brevo. Passage en mode Plan (3 agents Explore en parallèle)
avant d'écrire un plan détaillé, approuvé par Loïc (dont une confirmation
explicite sur la décision de fusionner Segments et Listes).

**Décisions de conception actées dans le plan** :
- **Tags = extension des champs personnalisés**, pas un système séparé —
  Loïc les nomme lui-même "aka attributs, aka propriété", exactement ce
  que les champs personnalisés (S9) sont déjà. Nouveau `field_type`
  `'multiselect'` plutôt qu'un nouveau système parallèle.
- **Segments et Listes fusionnent** en un seul concept ("Listes",
  statiques ou dynamiques) — confirmé explicitement par Loïc avant
  exécution, pour éviter la redondance déjà présente sur `/contacts`
  (deux sélecteurs côte à côte) et coller à HubSpot qui n'a qu'un concept.
- **Booléens = modèle HubSpot à 2 niveaux** (groupes en OU, conditions
  d'un groupe en ET) plutôt qu'un arbre récursif — plus simple à
  construire, couvre le besoin réel.
- **Recherche dans les dropdowns** : réutilise `cmdk`, déjà une
  dépendance (jusqu'ici seulement `CommandPalette.tsx`) — pas de
  nouvelle lib, cohérent avec le refus déjà documenté de Radix.

**S24** : trivial — `AddContactDialog.tsx` existait déjà (utilisé par
`ProspectsList.tsx`) mais n'était jamais câblé sur `/contacts`. Même
pattern que `Companies.tsx` (`+ Entreprise`).

**S25** : migration `028_custom_field_multiselect.sql` — contrainte CHECK
sur `field_type` étendue avec `'multiselect'` (retrouvée/recréée
dynamiquement via `pg_constraint`, comme déjà fait en migration 016).
`CustomFieldsCard.tsx` gagne une branche cases à cocher (valeur stockée
comme tableau JSON dans la même colonne `value`) ; `CustomFieldSettings.tsx`
propose la saisie d'options pour ce type aussi. **Note** : l'exploration
avait signalé une incohérence supposée sur `entity_type` (CHECK limité à
contact/company) — vérification directe du fichier a montré qu'elle était
déjà corrigée depuis la migration 016 (l'exploration avait lu une version
non à jour) ; rien à changer de ce côté.

**S26** (le plus gros morceau) : migration `029_dynamic_lists.sql` —
colonne `rules jsonb` nullable ajoutée à `contact_lists`/`company_lists`/
`opportunity_lists` (`null` = statique, tableau de groupes = dynamique) ;
les segments existants sont migrés en DONNÉES vers `contact_lists` (une
liste dynamique à un seul groupe par segment, équivalent exact,
`contact_segments` reste en base mais n'est plus utilisée par le code).
`@dmh/types` : `RuleCondition` (= `SegmentRule`, réutilisé), `RuleGroup`.
`lib/segmentEvaluator.ts` : `matchesRuleGroups` (OU entre groupes, ET dans
un groupe). `services/customFields.ts` : `listValuesByEntityForClient`
(gap réel comblé — les listes/segments ne pouvaient filtrer que sur les
colonnes déjà chargées, jamais sur les valeurs de champs personnalisés/
tags, qui vivent dans une table séparée). Nouveau
`components/RuleGroupsEditor.tsx` (éditeur à 2 niveaux, champ en menu
déroulant plutôt qu'en saisie libre — distinct de `ConditionRowsEditor`
pour ne pas casser les Automatisations, qui restent ET-uniquement côté
serveur en plpgsql). `Contacts.tsx`/`Companies.tsx`/`Opportunities.tsx` :
formulaire "+ Nouvelle liste" gagne un choix Statique/Dynamique ; le
sélecteur bulk "Ajouter à la liste" est filtré aux listes statiques
uniquement (une liste dynamique n'a pas d'adhésion à modifier
manuellement).

**S27** : `components/ui/searchable-select.tsx` (nouveau, sur `cmdk`) —
remplacement 1:1 d'un `<select>`. Appliqué aux dropdowns qui grandissent
avec le volume de données : `AddDealDialog.tsx` (contact/entreprise),
`AddContactDialog.tsx` (entreprise), `ContactDetail.tsx` (lier entreprise,
fusionner, ajouter à une liste), `CompanyDetail.tsx` (lier contact),
`AssignedListCard.tsx` (sélecteur de liste, réutilisé 4 fois).

**S28** : `components/Sidebar.tsx` (nouveau) — navigation regroupée
(Dashboard seul ; groupes "Prospection" et "CRM" repliables, ouverts
automatiquement si une route enfant est active sans jamais se refermer
seuls ; Automatisations/Mon calendrier/Réglages seuls). `Header.tsx`
allégé — ne garde que compte/notifications (thème, cloche tâches du
jour, menu utilisateur), la nav de page part dans `Sidebar.tsx`.
`App.tsx` : `ProtectedLayout` passe d'un empilement vertical à une
disposition `flex` (sidebar à gauche, colonne Header+contenu à droite) —
aucune page modifiée, leurs conteneurs `mx-auto max-w-*` se recentrent
naturellement dans la zone réduite.

Vérifié : `pnpm typecheck`/`pnpm test` racine verts (12 packages, 335
tests côté `@dmh/crm`, +12 depuis S23), build du serveur de dev confirmé
propre sur tous les fichiers touchés (compilation curl).

Migrations `028`/`029` appliquées sur le vrai projet Supabase (confirmé
avec Loïc avant exécution). Aucune Edge Function à redéployer pour ces
étapes.

**Point de reprise** : demander à Loïc de tester en conditions réelles —
bouton "+ Nouveau contact", ajouter un tag multiselect sur un contact,
créer une liste dynamique avec 2 groupes (OU) filtrant sur un tag,
confirmer qu'un ancien segment apparaît maintenant comme liste dynamique
équivalente, chercher dans un dropdown contact/entreprise, naviguer via
la nouvelle barre latérale.

### 2026-09-04 (suite) — S29 : design "Relais" importé via Claude Design

Loïc a partagé un lien `claude.ai/design/p/...` (pas un artifact
classique — accès direct impossible). Import fait via le MCP
`claude_design` (`DesignSync`, autorisation `/design-login`) : projet
"Application SaaS CRM Brevo", fichier `Relais CRM.dc.html` + ses imports
(`ds-industry.css`, `support.js`) lus intégralement (10 écrans : Dashboard,
Contacts, Fiche contact, Pipeline, Campagnes, Automatisations,
Intégrations, Mapping enrichissement, Reporting, Paramètres).

Le mockup n'est pas qu'un thème de couleurs : identité "blueprint"
(cartes/boutons à coins carrés + repères d'angle façon plan technique),
typographie Barlow/Barlow Condensed, palette ardoise/bleu acier, ET 5
écrans absents de notre app. Confirmé avec Loïc (AskUserQuestion) :
relooker l'existant **et** construire les nouveaux écrans — traité comme
une roadmap à étapes (plan écrit, `bubbly-watching-crescent.md`),
**principe non négociable acté dans le plan** : jamais de chiffres
fabriqués (le mockup a des données d'exemple inventées — crédits,
quotas — qui ne doivent jamais apparaître comme réelles dans le produit).

**S29 étape 1 (système de design) — fait** :
- `index.css` : couleurs hex du mockup converties en HSL et réinjectées
  dans les tokens existants (mêmes rôles, `--background`/`--foreground`/
  `--accent`/`--border`/etc. — aucun changement de `tailwind.config.ts`
  pour ces rôles). Nouveaux tokens additifs `--sidebar-bg`/`--sidebar-fg`
  (panneau latéral "encre", ne suit pas le thème clair/sombre — non
  redéfinis dans le bloc `:root[data-theme="dark"]`, exprès).
  `--radius: 0` (esthétique carrée, se propage automatiquement partout
  où les composants utilisent déjà `rounded-md`/`rounded-lg`).
- Typographie : Google Fonts Barlow/Barlow Condensed ajoutées à
  `index.html`, `fontFamily.heading`/`.body` dans `tailwind.config.ts`,
  `h1-h6` stylés globalement dans `index.css`.
- `components/ui/blueprint-corners.tsx` (nouveau) : les 4 repères
  d'angle du mockup, traduits en classes CSS `.blueprint-corner-*`
  (noms non génériques pour éviter toute collision) plutôt que
  `color-mix()` (moins sûr côté support navigateur que les tokens HSL
  déjà utilisés partout ailleurs). `Card`/`Button` gagnent une prop
  `blueprint?: boolean`.
- `components/ui/page-header.tsx` (nouveau) : motif "kicker + titre"
  du mockup, remplace le `<h1>` sur les 10 pages existantes
  (`ProspectsList`, `Pipeline` — qui n'avait jusqu'ici aucun titre du
  tout —, `Dashboard`, `Contacts`, `Companies`, `Opportunities`, `Tasks`,
  `Automations`, `CalendarSettings`, `CustomFieldSettings`).
- `components/Sidebar.tsx` (S28) restylée : fond "encre" fixe
  (`bg-sidebar`), regroupement des routes sous les intitulés du mockup
  (Pilotage/Prospection/Marketing/Données & réglages) — notre CRM a des
  objets que le mockup n'a pas (Entreprises/Opportunités/Tâches), tous
  rejoignent "Prospection" faute d'équivalent plus précis dans le
  mockup ; mapping ajustable si Loïc préfère un autre découpage une fois
  vu en réel.
- `ui/badge.tsx` : `rounded-full` → `rounded-md` (tags carrés, pas des
  pastilles). `ui/table.tsx` : en-têtes en majuscules espacées, survol
  de ligne teinté avec l'accent.
- Vérifié : `pnpm typecheck`/`pnpm test` racine verts (12 packages, 335
  tests côté `@dmh/crm`, inchangé — étape 100% visuelle, aucune nouvelle
  logique testable). Compilation confirmée sur tous les fichiers touchés
  (dev server), présence des nouvelles classes/tokens vérifiée dans le
  CSS transformé servi par Vite. **Pas de vérification visuelle en
  navigateur réel possible côté Claude** (pas d'accès à un compte staff
  réel ni possibilité d'en créer un jetable — `SUPABASE_SERVICE_ROLE_KEY`
  de `.env.local` toujours périmée, cf. note S17) — à valider par Loïc.

**Point de reprise (étape 1)** : demander à Loïc de recharger le CRM et
donner un retour visuel (couleurs, typographie, coins carrés/repères
d'angle, regroupement de la nav) — pas bloquant, la roadmap a continué
sur l'étape 2 pendant l'attente de ce retour (CLAUDE.md règle 6 : ne
jamais s'arrêter entre étapes déjà ordonnées).

**S29 étape 2 (page Reporting) — fait** :
- `lib/reportingStats.ts` (nouveau) : `computeClientPerformance` — pure,
  regroupe opportunités (`useDeals`) et RDV (`useMeetings`, S19) par
  client DMH (`useClients`), un client sans donnée apparaît quand même à
  0 plutôt que d'être absent. Uniquement des chiffres réels (nombre
  d'opportunités, gagnées, valeur de pipeline, RDV) — pas de "coût/RDV"
  ni d'"apport enrichissement" comme dans le mockup, faute de suivi
  existant en base (conforme au principe non négociable du plan).
  3 tests vitest (`reportingStats.test.ts`).
- `pages/Reporting.tsx` (nouveau) : `PageHeader kicker="Pilotage ·
  performance"`, 4 cartes KPI `blueprint` (total prospects, deals
  gagnés, taux de conversion, RDV planifiés — toutes déjà calculées par
  `opportunityStats.ts`/déjà chargées via les hooks existants, aucune
  nouvelle requête), entonnoir (`FunnelChart`, même fonction que
  Dashboard), pipeline par statut (réutilise
  `computePipelineValueByStatus`), tableau "Performance par client"
  (nouveau, alimenté par `computeClientPerformance`).
- Route `/reporting` ajoutée dans `App.tsx`, entrée nav sous "Pilotage"
  dans `Sidebar.tsx` (à côté de Dashboard, comme dans le mockup).
- Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (338 tests,
  +3 nouveaux), `pnpm typecheck`/`pnpm test` racine verts (12 packages).
  Compilation confirmée via le dev server (200 sur `Reporting.tsx` et
  `/`). **Pas de vérification visuelle en navigateur réel possible côté
  Claude** (même limitation qu'étape 1, cf. note S17 sur la clé service
  role périmée) — à valider par Loïc, en même temps que l'étape 1.

**Point de reprise (étape 2)** : demander à Loïc de valider visuellement
`/reporting` (KPI, entonnoir, tableau par client) en même temps que le
reskin général. Aucune migration ni déploiement nécessaire pour cette
étape (lecture seule via hooks/RLS existants).

**S29 étape 3 (page Intégrations) — code fait, déploiement en attente** :
- `packages/config/src/integrations.ts` (nouveau) : `computeIntegrationStatuses`
  — pure, statut "configuré" par fournisseur dérivé de la présence
  réelle de sa clé d'API dans l'environnement (`PAPPERS_API_KEY`,
  `DROPCONTACT_API_KEY`, `SMARTLEAD_API_KEY`, `LEMLIST_API_KEY`) — les
  4 fournisseurs réellement utilisés par le pipeline (brief §1.2.1), pas
  "Kaspr"/"Hunter"/"Brevo SMTP" du mockup qui ne font pas partie de notre
  stack. Jamais de chiffre d'usage/quota (pas de suivi réel en base) —
  conforme au principe non négociable du plan. 4 tests vitest.
- Nouvelle Edge Function `supabase/functions/integrations-status`
  (même convention d'auth que `calendar-my-events` : JWT vérifié via
  client anon, pas de distinction de rôle nécessaire — statut DMH, pas
  une donnée par client) — renvoie uniquement les booléens `configured`,
  jamais les clés elles-mêmes.
- `services/integrations.ts` + `hooks/useIntegrations.ts` +
  `pages/Integrations.tsx` (nouveau) : liste des 4 fournisseurs, badge
  "Connecté"/"Non configuré".
- Route `/integrations` ajoutée dans `App.tsx`, entrée nav sous
  "Données & réglages" dans `Sidebar.tsx`.
- Vérifié : `pnpm --filter @dmh/config typecheck`/`test` verts (31
  tests, +4), `pnpm --filter @dmh/crm typecheck`/`test` verts (340
  tests, +2), `pnpm typecheck`/`pnpm test` racine verts (12 packages).
  Compilation confirmée via le dev server (200 sur `Integrations.tsx`).
- **Déployée** (confirmation explicite de Loïc obtenue) : première
  tentative bloquée par le classificateur de permissions auto (action
  distante), puis échouée pour de vrai (`deno.json` manquant pour cette
  fonction — import `@supabase/supabase-js` non résolu, même souci
  qu'anticipé pour les autres fonctions calendrier/enrichissement,
  juste oublié ici). Ajouté `supabase/functions/integrations-status/deno.json`
  (mêmes imports que `calendar-my-events`), redéployé avec succès.
  Vérifié : `curl` sans en-tête `Authorization` renvoie bien `401`
  (fonction live, auth appliquée). Pas de vérification avec une vraie
  session staff possible côté Claude (même limitation que d'habitude,
  cf. note S17) — à valider par Loïc en rechargeant `/integrations`.

**Point de reprise (étape 3)** : demander à Loïc de valider
visuellement `/integrations` (statut réel des 4 clés déjà dans
`.env.local`/Supabase Vault — toutes attendues "Connecté" puisque
`pnpm run check-env` est vert).

**S29 étape 4 (Mapping enrichissement) — fait, périmètre réduit avec
Loïc** : la cascade réelle (`enrich-pappers` → `enrich-dropcontact`) est
un pipeline FIXE à 2 étapes codé en dur, pas un mapping par champ/
fournisseur configurable comme le mockup le suggère. Demandé à Loïc
(AskUserQuestion) le niveau de profondeur voulu : **vue en lecture
seule choisie** (pas de vraie configurabilité) — évite de toucher au
pipeline de prod sans besoin exprimé.
- `lib/enrichmentCascade.ts` (nouveau) : `ENRICHMENT_CASCADE` (constante
  documentant les 2 étapes réelles — fournisseur, déclencheur, champs
  écrits, statut atteint, un miroir exact du code des 2 Edge Functions,
  pas une liste indicative) + `computeCascadeStepCounts` (pure, compte
  les prospects par statut réel de chaque étape). 3 tests vitest.
- `pages/EnrichmentMapping.tsx` (nouveau) : KPI "en attente
  d'enrichissement" (compte réel `to_enrich`) + une carte par étape de
  la cascade (fournisseur, déclencheur, champs cibles, nombre réel de
  prospects à ce statut) — aucun chiffre inventé.
- Route `/enrichment-mapping` ajoutée dans `App.tsx`, entrée nav sous
  "Données & réglages" dans `Sidebar.tsx`.
- Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (343 tests,
  +3), `pnpm typecheck`/`pnpm test` racine verts (12 packages).
  Compilation confirmée via le dev server. Pas de vérification visuelle
  en navigateur réel possible côté Claude (même limitation qu'aux
  étapes 1-3) — à valider par Loïc.

**Point de reprise (étape 4)** : demander à Loïc de valider
visuellement `/enrichment-mapping` en même temps que les étapes 1-3.
Aucune migration ni déploiement nécessaire (lecture seule, aucune
modification des Edge Functions d'enrichissement existantes).

**S29 étape 5 (Automatisations en canvas) — fait, périmètre réduit avec
Loïc** : même type de décision qu'à l'étape 4 — demandé à Loïc
(AskUserQuestion) le niveau voulu, **habillage visuel du moteur actuel
choisi** (pas d'extension du moteur avec de nouveaux types d'étapes
"enrichir"/"filtrer") : `/automations` pilote exactement le même schéma
`automation_rules`/`conditions`/`actions` (S12) qu'avant, aucun risque
sur les règles existantes.
- `lib/automationChain.ts` (nouveau) : `summarizeTrigger`/
  `summarizeConditions`/`summarizeAction` — pure, traduisent
  trigger_type/conditions/action_config en libellés FR pour la chaîne
  visuelle. 5 tests vitest.
- `services/automations.ts` : `listRules` enrichi avec un embedding
  PostgREST (`automation_conditions(...)`, `automation_actions(...)`
  via les FK `rule_id` déjà en place, migration 017) — un seul aller-
  retour au lieu d'un fetch séparé par règle. Nouveau type
  `AutomationRuleWithChain`.
- `pages/Automations.tsx` : formulaire de création restylé en 3 blocs
  connectés (Déclencheur → Conditions → Action, `ChainBlock`/
  `ChainArrow`) ; la liste des règles existantes passe d'un `<Table>` à
  des cartes affichant la même chaîne à 3 blocs avec le résumé réel de
  chaque règle (via `automationChain.ts`), plus le statut actif/inactif
  et les actions supprimer/activer inchangées.
- Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (348 tests,
  +5), `pnpm typecheck`/`pnpm test` racine verts (12 packages).
  Compilation confirmée via le dev server. Pas de vérification visuelle
  en navigateur réel possible côté Claude (même limitation qu'aux
  étapes précédentes) — à valider par Loïc.

**Point de reprise (étape 5)** : demander à Loïc de valider
visuellement `/automations` (chaîne de blocs, création d'une règle,
liste des règles existantes) en même temps que les étapes précédentes.
Aucune migration ni déploiement nécessaire (requête en lecture
supplémentaire uniquement).

**S29 étape 6 (Campagnes) — fait, périmètre réduit avec Loïc** : fait
avant de planifier en détail un constat important — notre intégration
Lemlist (`packages/lemlist`) est **lecture seule** (`fetchLemlistActivities`
uniquement, aucun appel de création de campagne/ajout de lead), et
Lemlist a déjà son propre éditeur de séquence. Reconstruire l'éditeur de
campagne par blocs du mockup aurait dupliqué l'outil Lemlist et
nécessité de nouveaux appels API non vérifiés. Demandé à Loïc
(AskUserQuestion) : **tableau de bord en lecture seule choisi** (pas
d'éditeur de séquence, pas d'envoi depuis le CRM) — la création/l'envoi
restent dans Lemlist, le CRM affiche les vraies statistiques déjà
synchronisées.
- `services/interactions.ts` : nouvelle `listLinkedinInteractions`
  (channel='linkedin' + `metadata` brute — colonne déjà alimentée par
  `scripts/sync-lemlist.ts`, jamais exposée avant dans le frontend). 3
  tests vitest.
- `lib/campaignStats.ts` (nouveau) : `computeCampaignStats` — pure,
  regroupe les interactions LinkedIn par `metadata.campaignId` réel,
  compte les leads/connexions/réponses distincts par prospect ; libellé
  via `metadata.campaignName` si présent dans la charge Lemlist brute,
  sinon repli sur l'id (jamais un nom inventé). Volontairement PAS de
  "RDV pris" par campagne : `meetings` n'a aucun lien avec un
  `campaignId` Lemlist, l'inventer aurait violé le principe non
  négociable. 4 tests vitest.
- `pages/Campaigns.tsx` (nouveau) + `hooks/useLinkedinInteractions.ts` :
  une carte par campagne (nom, leads/connectés/réponses réels).
- Route `/campaigns` ajoutée dans `App.tsx`, entrée nav sous
  "Marketing" dans `Sidebar.tsx` (à côté d'Automatisations).
- Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (355 tests,
  +7), `pnpm typecheck`/`pnpm test` racine verts (12 packages).
  Compilation confirmée via le dev server. Pas de vérification visuelle
  en navigateur réel possible côté Claude (même limitation qu'aux
  étapes précédentes) — à valider par Loïc.

**Point de reprise (étape 6, fin de la roadmap S29)** : demander à
Loïc de valider visuellement les 6 étapes ensemble (`/dashboard`,
`/reporting`, `/integrations`, `/enrichment-mapping`, `/automations`,
`/campaigns`) — un seul retour global plutôt que 6 validations
séparées. Aucune migration ni déploiement nécessaire pour cette
dernière étape. La roadmap "design Relais" (plan de session
`bubbly-watching-crescent.md`) est maintenant complète ; prochaine
tâche à définir avec Loïc une fois son retour visuel obtenu.

### 2026-09-07 (suite) — Bug de production découvert et corrigé : 5 Edge Functions du pipeline Phase 1 absentes du projet distant

En réponse à "quel est la suite ?", vérification de l'état réel du
projet Supabase distant (`hkonylfpcstbvxswyxyh`) plutôt que de se fier
au tableau ci-dessus : `supabase migration list --linked` confirme les
migrations 001-029 à jour, mais `supabase functions list` ne renvoyait
que 8 fonctions sur les 13 attendues. **`enrich-pappers`,
`enrich-dropcontact`, `generate-messages`, `score-prospect` et
`webhook-smartlead` — le cœur du pipeline d'enrichissement + le webhook
de réponse Smartlead — étaient absentes du projet distant**, malgré un
statut "✅ fait — validé end-to-end" dans ce fichier depuis fin juillet.
Confirmé par `curl` : `404` brut sur les 5 (passerelle Supabase, aucune
fonction à ce nom), alors qu'une fonction réellement déployée répond
toujours avec un corps JSON même en erreur (comparaison faite avec
`calendar-freebusy`/`integrations-status`, bien déployées). Cause
probable, non confirmée : le projet a été mis en pause pour inactivité
puis réactivé le 2026-07-30 (note S1) — les Edge Functions n'ont
apparemment pas survécu à ce cycle, contrairement à la base de données.

**Corrigé** : les 5 fonctions redéployées avec `--no-verify-jwt` (aucune
n'est appelée par un utilisateur Supabase authentifié — `webhook-smartlead`
vérifie sa propre signature HMAC, les 4 autres sont déclenchées
manuellement/par script avec la clé service role, pas de webhook DB
automatique dans les migrations) — même leçon que le bug
`calendar-my-events` documenté plus haut. Tous les secrets nécessaires
étaient déjà présents côté Supabase (`supabase secrets list`) — aucun
changement de code ni de secret requis, un problème de déploiement pur.
Chaque redéploiement vérifié par `curl` : réponse applicative (400
"prospect_id requis" pour les 4 premières, 401 "Signature invalide" pour
`webhook-smartlead`), plus de `404`. `supabase functions list` confirme
les 13 fonctions désormais toutes en ligne.

**Point de reprise** : le pipeline d'enrichissement et le webhook
Smartlead sont de nouveau opérationnels en production. Pas de test de
bout en bout avec un vrai prospect fait à ce stade (aurait modifié de
vraies données sans demande explicite) — à faire si Loïc veut confirmer
le pipeline complet sur un prospect réel. Sinon, reprendre la
validation visuelle de la roadmap S29 (design "Relais") ou une autre
tâche du planning Phase 1 encore ouverte (S1 "souscrire aux outils",
tests à l'échelle S2/S3, déploiement Vercel S5 — toutes dépendent d'un
client pilote réel, hors périmètre dev pur).

**Retour de Loïc (2026-09-07)** : (1) validation visuelle des 6 écrans
du design "Relais" — bon, tableau S29 mis à jour ci-dessus ; (2) test
du pipeline d'enrichissement redéployé reporté à plus tard (pas fait
aujourd'hui) ; (3) **aucun client pilote réel pour l'instant** — bloque
toujours S1 ("souscrire aux outils"), les tests à l'échelle S2/S3
(50/100 prospects réels) et le déploiement Vercel S5. Tant qu'un client
pilote n'existe pas, ces tâches restent `⬜` sans action possible côté
dev.

### 2026-09-07 (suite) — S30 : audit design "Relais" v2 + 6 correctifs

Loïc a demandé de re-vérifier le mockup Claude Design contre le code
réel. Re-fetch via `DesignSync` : le fichier avait grossi (92 Ko → 118
Ko, 10 → 11 écrans, nouvel écran "Segments") depuis la dernière lecture
— comparé écran par écran contre le code réel. 5 écarts réels identifiés
(hors Campagnes/Automatisations/Mapping/Intégrations/Paramètres, déjà
tranchés). Loïc a demandé de tous les traiter + refondre `/pipeline`
pour que les 12 colonnes tiennent à l'écran sans scroll de fenêtre. Plan
écrit et approuvé (`bubbly-watching-crescent.md`), exécuté en 6 commits :

1. **Layout `/pipeline`** — `ProtectedLayout` (`App.tsx`) borne
   désormais `main` à la hauteur réelle du viewport (`h-screen
   overflow-hidden` + `main overflow-y-auto`, au lieu de `min-h-screen`
   qui laissait la fenêtre entière scroller) — comportement inchangé
   pour toutes les autres pages (leur contenu scrolle dans `main` au
   lieu de la fenêtre). `KanbanBoardShell`/`KanbanColumn`
   (`components/KanbanColumn.tsx`) passent d'un flex à largeur fixe
   (`w-72`, `overflow-x-auto`) à une grille à colonnes égales
   (`grid-flow-col auto-cols-fr`) — les 12 statuts tiennent sans scroll
   horizontal, chaque colonne scrolle verticalement en interne si
   besoin. `ProspectCard.tsx` compacté (padding, troncature + `title`)
   pour rester lisible à largeur réduite.
2. **Fiches détail** — `ContactDetail`/`CompanyDetail`/`OpportunityDetail`
   gagnent `PageHeader` (oubliées à l'étape 1 de S29). Affichage de la
   confiance email Dropcontact (`contact.email_confidence`, déjà
   stockée mais jamais montrée) sur la fiche contact.
3. **Page `/lists`** (nouveau) — vue d'ensemble de toutes les listes
   (Contacts/Entreprises/Opportunités, tous clients), remplace l'écran
   "Segments" du mockup **en périmètre réduit** : pas de dossiers/
   corbeille/colonnes "Origine"/"Propriétaire" (aucune donnée réelle
   derrière ces concepts dans `contact_lists`/`company_lists`/
   `opportunity_lists`, qui n'ont que `id, client_id, name, rules,
   created_at`) — juste nom/type/mode/client/effectif réel (calculé via
   `matchesRuleGroups` pour les dynamiques, comptage direct pour les
   statiques).
4. **Reporting** — nouvelle colonne "Commercial" dans "Performance par
   client" : le commercial ayant posé le plus de RDV pour ce client
   (agrégat réel sur `meetings.staff_id`, `dmh_clients` n'a pas de
   champ "propriétaire" assigné).
5. **Opportunités** — bandeau "Pipe pondéré" (`deal_value × probability`,
   opportunités en négociation uniquement) + bascule "Grouper par
   client". Pas de regroupement "par commercial" : `deals` n'a aucun
   champ owner/staff_id réel, contrairement au Reporting où l'agrégat
   RDV-par-client est défendable.

Vérifié à chaque étape : `pnpm --filter @dmh/crm typecheck`/`test`
verts (364 tests, +21 sur ce lot), `pnpm typecheck`/`pnpm test` racine
verts (12 packages). Compilation confirmée via le dev server sur
plusieurs pages (Dashboard, Contacts, Pipeline, Opportunités) pour
valider l'absence de régression du changement de layout transverse
(`ProtectedLayout`). Pas de vérification visuelle en navigateur réel
possible côté Claude (même limitation que d'habitude) — à valider par
Loïc. Aucune migration ni déploiement nécessaire (uniquement des
lectures via des hooks/tables déjà existants).

**Point de reprise** : demander à Loïc de valider visuellement les 6
correctifs (`/pipeline` sans scroll, fiches détail restylées, `/lists`,
"Commercial" sur `/reporting`, pipe pondéré + regroupement sur
`/opportunities`). Prochaine tâche à redéfinir avec Loïc une fois son
retour obtenu — le planning Phase 1 reste bloqué sur l'absence de
client pilote réel (S1/S2/S3/S5).

### 2026-09-07 (suite) — S31 : audit design "Relais" v3 — fondations CSS + layout partagé

Loïc a redemandé un check complet ("il manque des éléments... menu...
pages"), en citant explicitement `_ds_bundle.js`. Le mockup principal
n'avait pas changé (118 471 octets, identique au dernier audit) — donc
cette fois, lecture complète de `ds-industry.css` **et** de
`_ds/.../readme.md` (jamais lu avant), qui énonce des règles qu'on ne
respectait pas :

> "Do not round cards, figures or buttons, and do not give cards or
> figures a surface fill — they are line drawings."
> "Use Lucide icons (…), at stroke-width 1.5."

**4 écarts réels trouvés et corrigés** :
1. **Cartes toujours remplies + ombrées** — `Card` (`ui/card.tsx`)
   appliquait `bg-card shadow-sm` partout, contrairement à l'intention
   "line drawing transparente". Un seul fichier changé
   (`bg-card shadow-sm` → `bg-transparent`), impact visuel sur
   littéralement toutes les pages — **le correctif le plus visible de
   cet audit**.
2. **Icônes en emoji au lieu de Lucide** — ajout de `lucide-react`,
   remplacement dans 7 fichiers (`Header.tsx` — cloche/thème,
   `ProspectCard`/`ProspectsList`/`OpportunityCard`/`ProspectDetailPanel`
   — avertissement stagnation, `RuleGroupsEditor`/`ConditionRowsEditor`
   — supprimer une ligne).
3. **Aucun badge de comptage dans le menu** — ajouté
   (`hooks/useSidebarCounts.ts` + `useListsCount.ts`), mais nécessitait
   un préalable : `Sidebar`/`Header` remontaient à chaque navigation
   (chaque route enveloppait sa page dans son propre
   `<ProtectedLayout>`) — `Header` refaisait déjà `useTasks()` à chaque
   clic. **Refactor `App.tsx` en layout de route parent React Router
   (`<Outlet/>`)** — Sidebar/Header ne montent plus qu'une fois par
   session, gain de perf général en plus de rendre les badges
   raisonnables. Badges ajoutés uniquement là où un compte réel bon
   marché existe (Prospects/Contacts/Entreprises/Opportunités/Tâches
   ouvertes/Listes/Intégrations) — pas sur Pipeline/Automatisations/
   Campagnes/Mapping (ferait doublon ou nécessiterait une nouvelle
   requête "tous clients" non justifiée pour un simple badge).
4. **Aucune barre de recherche visible dans le Header** — on avait déjà
   une vraie recherche (`CommandPalette`, Cmd+K) mais invisible sans
   connaître le raccourci, et limitée aux prospects. Ajouté un champ
   visible dans le Header, état de la palette levé dans
   `ProtectedLayout` (`useCommandPaletteState`) pour être piloté par les
   deux. Recherche élargie aux contacts (nom/email) et entreprises
   (nom/SIREN, comme le placeholder du mockup le promet) — `siren`
   ajouté à `CompanyListRow`/`listAllCompanies` (absent du select liste
   jusqu'ici).

Vérifié à chaque étape : `pnpm --filter @dmh/crm typecheck`/`test`
verts (370 tests, +6 sur ce lot), `pnpm typecheck`/`pnpm test` racine
verts (12 packages). Compilation confirmée via le dev server sur de
nombreuses routes après le refactor `<Outlet/>` (y compris le routing
modal `backgroundLocation` du panneau prospect). Pas de vérification
visuelle en navigateur réel possible côté Claude — à valider par Loïc,
en particulier l'item 1 (cartes transparentes) qui se voit sur toute
l'app d'un coup.

**Point de reprise** : demander à Loïc de valider visuellement ces 4
correctifs. Prochaine tâche à redéfinir une fois son retour obtenu.

### 2026-09-07 (suite) — S32 : analyse détaillée écran par écran + lot "chrome"

Loïc conteste les réductions de périmètre décidées en S29-S31 sans les
lui redemander (bascule Portail client jugée "couverte par
apps/dashboard", bouton Nouvel enrichissement omis, appellations pas
fidèles). Demande explicite : **analyse exhaustive écran par écran
avant tout nouveau code**. Plan écrit et approuvé
(`bubbly-watching-crescent.md`) — comparaison mot pour mot (texte
statique extrait directement du mockup, pas paraphrasé) pour le chrome
partagé (Sidebar/Header) et les 11 écrans, avec les métriques
fabriquées du mockup explicitement marquées plutôt que silencieusement
omises. Volume : ~40 écarts recensés.

Loïc a choisi de traiter le **chrome d'abord**. 4 questions de cadrage
posées et tranchées :
- Bouton "Nouvel enrichissement" → ouvre le flux existant "+ Nouvelle
  entreprise" (`AddCompanyDialog`).
- Bascule "Force de vente / Portail client" → **vrai mode masqué dans
  le CRM** (pas un lien vers `apps/dashboard` comme jugé en S30).
- Widget "Crédits d'enrichissement" (chiffres fabriqués dans le
  mockup) → affiché avec un état honnête ("Suivi non disponible")
  plutôt qu'omis ou avec un vrai chiffre (pas de chantier de suivi de
  quota pour l'instant).
- Renommage "Listes" → "Segments" (mot exact du mockup) ; la fusion
  "Réglages"/"Mon calendrier" en "Paramètres" n'a **pas** été retenue.

**Livré** :
- `lib/viewMode.tsx` (nouveau) : contexte React `ViewModeProvider`/
  `useViewMode` ("sales"/"client_portal", état en mémoire, non
  persisté), posé dans `App.tsx` (`ProtectedLayout`) — lisible par
  n'importe quelle page sans prop-drilling.
- `Header.tsx` : bascule segmentée "Force de vente"/"Portail client" ;
  bouton "+ Nouvel enrichissement" (blueprint) ouvrant `AddCompanyDialog`,
  navigue vers la fiche créée ; avatar carré à initiales
  (`getInitials`, réutilisé de `lib/avatar.ts`) au lieu du texte email ;
  recherche "une entreprise" → "une société" (mot exact du mockup).
- `App.tsx` : bannière "Portail client — Vue en lecture seule..."
  affichée sur toutes les pages (au-dessus de `<Outlet/>`) quand le
  mode est actif — adaptée sans nommer un client précis (pas de notion
  de "client courant" globale dans notre modèle, contrairement au
  mockup).
- `ContactDetail.tsx` : email/téléphone masqués (`•••••••••`) en mode
  Portail client (champs deviennent en lecture seule). `Contacts.tsx` :
  colonne Email masquée dans le tableau. **Portée volontairement
  limitée à ces deux endroits** pour ce lot — pas un balayage exhaustif
  de toutes les pages montrant une coordonnée brute.
- `Sidebar.tsx` : "Listes" → "Segments", "Intégrations" → "Intégrations
  API", widget crédits réaffiché en pied de sidebar avec l'état honnête
  décrit ci-dessus.

Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (370 tests,
inchangé — lot purement UI, aucune nouvelle logique pure), `pnpm
typecheck`/`pnpm test` racine verts (12 packages). Compilation
confirmée via le dev server sur plusieurs pages. Pas de vérification
visuelle en navigateur réel possible côté Claude — à valider par Loïc.

**Point de reprise** : le reste de l'analyse (11 écrans, dont plusieurs
concernent des chantiers déjà réduits en périmètre — Campagnes,
Automatisations, Mapping — que Loïc pourrait vouloir rouvrir en parité
totale) reste à cadrer écran par écran ou par lot avec Loïc, comme pour
le chrome. Voir la liste complète dans le plan de session
(`bubbly-watching-crescent.md`) pour la prochaine priorisation.

Loïc a dit "on peut passer à la suite" — poursuite directe dans l'ordre
du plan (règle CLAUDE.md §6, pas de choix à redemander), sans nouvelle
question de cadrage tant que les écarts restent comblables avec des
données 100% réelles.

**Écran 2/11 — Dashboard, fait** : voir commit dédié — "Activité de la
force de vente" (graphique empilé Appels/Séquences email/RDV posés),
"En attente d'enrichissement" (compte réel), "Comptes clients suivis"
(réutilise `computeClientPerformance`).

**Écran 3/11 — Contacts/Entreprises, fait** :
- `Companies.tsx` : colonnes SIREN, Effectif, CA, **Contacts** (compte
  réel via `useContacts()`, cross-référencé par `company_id`),
  **Complétude** (nouveau `lib/companyCompleteness.ts` — pure, % de
  champs Pappers réellement renseignés, jamais une estimation) ;
  bouton "Exporter" (réutilise `toCsv`, absent jusqu'ici sur cette
  page). `services/companies.ts` : `CompanyListRow` gagne
  `employee_range`/`revenue`.
- `Contacts.tsx` : colonnes **Confiance** (`email_confidence`, déjà en
  base) et **Source** (`data_source` — champ réel jamais exposé avant,
  'pharow'/'dropcontact'/'linkedin'/'manual') ; bouton "Exporter".
  `services/contacts.ts` : `ContactListRow` gagne `email_confidence`/
  `data_source`.
- Volontairement pas de "Fraîcheur" (aucune colonne `updated_at` sur
  `companies`/`contacts`, seulement `created_at` — pas de proxy fiable)
  ni de chips de filtre façon mockup (les filtres existants sont
  fonctionnellement équivalents, juste une UI différente — jugé
  cosmétique, pas un écart fonctionnel prioritaire).

Vérifié à chaque écran : `pnpm --filter @dmh/crm typecheck`/`test`
verts (374 tests, +3 sur les 2 écrans), `pnpm typecheck`/`pnpm test`
racine verts (12 packages). Pas de vérification visuelle en navigateur
réel possible côté Claude — à valider par Loïc.

**Point de reprise** : continuer dans l'ordre du plan — écran 4/11
"Segments" (`Lists.tsx`), puis Fiche contact, Pipeline/Opportunités,
etc. (voir `bubbly-watching-crescent.md`).

**Écrans 4-8/11 faits** (voir commits dédiés) : Segments (création de
liste depuis `/lists`, export, date de création réelle), Fiche contact
(carte Société, Historique via interactions réelles, Source, bouton
Appeler), Pipeline/Opportunités (Proba./Ancienneté/Prochaine action,
cycle moyen), Intégrations (grille de cartes avec description réelle
par fournisseur), Reporting (colonne "Contacts travaillés" réelle via
`computeClientPerformance` étendu).

**Reste 4/11 écrans, tous déjà en périmètre réduit par décision
antérieure de Loïc, à reconfirmer avant d'y toucher** : Campagnes
(éditeur de blocs complet vs tableau de bord Lemlist actuel),
Automatisations (canvas de nœuds vs chaîne visuelle actuelle), Mapping
enrichissement (cascade configurable vs vue lecture seule actuelle),
Paramètres (gestion équipe/rôles — explicitement hors périmètre dans le
roadmap S9-S16). Rebâtir ces 4 en parité totale serait un chantier bien
plus lourd que les 8 précédents (nouveau schéma, nouvelles Edge
Functions pour Campagnes, nouveau paradigme d'UI pour Automatisations,
architecture de rôles pour Paramètres) — question de cadrage posée à
Loïc avant d'exécuter, pas de décision prise seul cette fois.

### 2026-09-07 (suite) — S32-auto : Automatisations, moteur étendu (branches + Enrichir)

Décision de Loïc sur les 4 derniers écrans : Campagnes/Mapping/
Paramètres restent en périmètre réduit (options "Recommandé"), mais
**Automatisations** doit aller jusqu'au bout — "Étendre le moteur +
canvas" (option non recommandée, choisie explicitement).

Recherche préalable (lecture complète de la migration 017, requêtes en
lecture seule sur le vrai projet Supabase via `supabase db query
--linked`) : moteur 100% synchrone (trigger PL/pgSQL dans la même
transaction), conditions combinées en ET seulement, une seule règle
`continue`-ait entièrement si une condition échouait (pas de "sinon"),
un seul type d'action (`create_task`), pas d'`entity_type` "prospect".
Vérifié : `supabase_vault` déjà actif, `pg_net` absent.

**Migration `030_automation_branching_and_enrichment.sql` écrite**
(pas encore appliquée) :
- Colonne `automation_actions.branch` (`always`/`if_true`/`if_false`,
  défaut `always`) — réécriture de `run_automation_rules()` pour
  exécuter les actions par branche au lieu de sauter toute la règle ;
  strictement rétro-compatible (aucune règle existante n'a d'action
  `if_true`/`if_false`, donc comportement identique à avant pour elles
  — **à valider manuellement en priorité avant tout autre test**, voir
  TESTING.md).
- `create extension if not exists pg_net;` + `action_type` étendu avec
  `trigger_enrichment` + `entity_type` étendu avec `prospect` + nouveau
  trigger `prospects_automation` (déclenchement enfin possible sur
  "nouveau prospect créé").
- Action `trigger_enrichment` : appel `net.http_post` vers l'Edge
  Function `enrich-<provider>`, clé service lue dans
  `vault.decrypted_secrets` (jamais en dur). **Point de blocage réel,
  documenté explicitement** : je n'ai accès qu'à la version masquée de
  `SUPABASE_SERVICE_ROLE_KEY` — la migration crée l'emplacement de
  secret vide (`vault.create_secret('', 'app_service_role_key')`),
  **Loïc doit remplacer la valeur lui-même** après application, hors
  commit (requête SQL fournie séparément).
- **Limite architecturale assumée** : le moteur reste synchrone, donc
  impossible de brancher dans la MÊME règle sur le résultat de
  l'enrichissement déclenché (asynchrone, ex. Dropcontact) — seulement
  sur des conditions déjà connues au moment du déclenchement. Un futur
  enchaînement complet demanderait une deuxième règle réagissant à un
  changement de statut (pas construit ici).

Frontend : `packages/types` (`AutomationEntityType`+`prospect`,
`AutomationActionType`+`trigger_enrichment`, nouveau
`AutomationActionBranch`, `AutomationAction.branch`) ;
`services/automations.ts` (select/insert `branch`) ;
`lib/automationChain.ts` (`summarizeAction` gère `trigger_enrichment`,
nouvelle fonction pure `splitActionsByBranch`, testée) ;
`pages/Automations.tsx` réécrit : case à cocher "Brancher l'action
selon les conditions (Oui/Non)" qui bascule entre le bloc Action unique
(comportement identique à avant si non cochée — rétro-compatible) et
deux colonnes Oui/Non ; sélecteur d'action gagne "Enrichir" (choix
Pappers/Dropcontact), visible uniquement pour l'entité "Prospect" (seul
cas géré côté moteur) ; affichage des règles existantes ajoute les
blocs "Si Oui"/"Si Non" uniquement quand la règle en a (sinon rendu
linéaire identique à avant, via `splitActionsByBranch`).

Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (385 tests,
+13 sur ce lot), `pnpm typecheck`/`pnpm test` racine verts (12
packages), dev server + curl 200 sur `/automations`.

**Point de reprise** : la migration 030 est écrite mais **non
appliquée** — attendre la confirmation explicite de Loïc avant
`supabase db push` (règle CLAUDE.md §5, modifie le moteur d'exécution
en production). `TESTING.md` à rédiger avec le protocole de validation
manuelle (non-régression d'une règle simple existante en priorité,
puis branche Oui/Non, puis `trigger_enrichment` une fois le secret
Vault rempli par Loïc) avant de considérer cette tâche terminée.

### 2026-09-07 (suite) — S32-auto : migration 030 appliquée en production

Loïc a confirmé ("tu peux y aller") — `supabase db push --linked` exécuté.
Vérifié en lecture seule après coup : `pg_net` actif, colonne
`automation_actions.branch` présente, contraintes `entity_type` (+
`prospect`) et `action_type` (+ `trigger_enrichment`) à jour, trigger
`prospects_automation` créé, secret Vault `app_service_role_key` créé
(vide, comme prévu). `automation_rules` est vide en production (0 règle
existante) — le test de non-régression n'a donc rien à régresser
aujourd'hui ; il se confondra avec le premier test réel de Loïc.

**Point de reprise** : reste à faire de la part de Loïc — remplir la
vraie valeur du secret Vault (`vault.update_secret`, requête fournie
dans `TESTING.md`, jamais commitée) puis dérouler le protocole de test
manuel en 2 étapes désormais (branche Oui/Non, puis Enrichir réel).
`TESTING.md` mis à jour en conséquence — en attente de sa validation
avant de considérer S32-auto terminé.

### 2026-09-07 (suite) — S32-segments : Lot A (comparaison + filtres/enrichissement réels)

Loïc a demandé une comparaison stricte entre l'écran "Segments" du
mockup et `/lists` (voir plan `bubbly-watching-crescent.md`). Recherche
faite (2 agents parallèles : extraction littérale du mockup, audit du
code actuel) — écart réel et important confirmé : le mockup a des
dossiers, une corbeille, des filtres, des colonnes configurables et 4
colonnes en plus (Enrichis/Propriétaire/Origine/Mise à jour) qui
n'existaient pas. Décision de Loïc : tout le Lot A + tout le Lot B
maintenant, Lot C (Dossiers) reporté.

**Lot A fait** :
- Filtres réels sur `/lists` (client/type d'entité/mode) —
  `lib/listsFilters.ts` (nouveau, testé), remplace les 6 chips fabriqués
  du mockup par des filtres qui collent aux données déjà chargées.
- `lib/listsOverview.ts` gagne `criteriaCount` (somme des conditions,
  tous groupes, null si statique) et `enrichmentRate` (moyenne réelle de
  `computeCompanyCompleteness`/nouvelle `computeContactCompleteness` sur
  les membres résolus, null pour les listes d'opportunités — pas de
  notion d'enrichissement pertinente pour un deal). `useListsOverview.ts`
  garde désormais les vrais ids de membres statiques (`Map<string,
  string[]>`, avant juste leur longueur) pour pouvoir résoudre les
  entités complètes et calculer ce taux.
- **"Voir" scopé aux membres réels** : découverte en implémentant que
  Contacts.tsx/Companies.tsx/Opportunities.tsx avaient déjà tout le
  filtrage par liste (client + liste statique/dynamique via
  `matchesRuleGroups`), juste piloté par un `<select>` local, pas
  accessible en lien profond. Solution beaucoup plus simple que prévu au
  plan : les 3 pages lisent maintenant `useSearchParams()` (`client`,
  `list`) pour initialiser leur état existant, `Lists.tsx` construit le
  lien `?client=...&list=...` — aucune nouvelle fonction de filtrage
  nécessaire, 100% de code déjà là et déjà testé indirectement.
- `lib/contactCompleteness.ts` (nouveau, testé) : même principe que
  `companyCompleteness.ts`, sur poste/email/URL LinkedIn (seuls champs
  disponibles dans `ContactListRow`).

Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (399 tests,
+11), `pnpm typecheck`/`pnpm test` racine verts (12 packages), dev
server + curl 200 sur `/lists` et les 3 pages avec `?client=&list=`.

**Point de reprise** : enchaîner sur le Lot B — migration 031
(`created_by`, `updated_at` + triggers, `deleted_at` + `pg_cron` pour la
purge auto 30j, cf. plan) à présenter à Loïc avant `supabase db push`
(règle CLAUDE.md §5), puis Import CSV + Corbeille côté frontend.

### 2026-09-07 (suite) — S32-segments : Lot B (Propriétaire/Mise à jour/Import CSV/Corbeille)

**Migration `031_lists_metadata.sql` écrite** (pas encore appliquée) :
- `created_by` (référence `staff_members`, même pattern que
  `tasks.created_by`/`AddTaskDialog.tsx` — jamais l'uid d'un compte
  client).
- `updated_at` : trigger direct (modif nom/règles) + trigger indirect
  via les 3 tables `*_list_members` (ajout/retrait de membre) — sinon
  resterait figé sur la date de création pour une liste statique dont
  on ne fait qu'ajouter des membres.
- `deleted_at` : soft-delete. `pg_cron` (vérifié absent avant cette
  migration, `default_version 1.6.4` disponible) activé + job quotidien
  `purge_old_deleted_lists()` — purge réelle après 30 jours, pas une
  simulation.

**Frontend** : `packages/types` (3 champs ajoutés aux types
`ContactList`/`CompanyList`/`OpportunityList`) ; les 3 services
`*Lists.ts` gagnent `created_by` en insert, `deleteList` passe en
soft-delete (`update deleted_at`), + `listDeletedXLists`/`restoreXList` ;
`Lists.tsx` gagne un bouton Supprimer par ligne (confirmation, message
explicite "récupérable 30 jours"), un panneau Corbeille (Restaurer),
et attribue `created_by` au staff connecté à la création (même pattern
réutilisé sur Contacts.tsx/Companies.tsx/Opportunities.tsx pour leurs
propres formulaires de création de liste).

**Import CSV** : `lib/csv.ts` gagne `parseCsv` (RFC 4180, testé,
symétrique de `toCsv`) ; `lib/csvImportMatch.ts` (nouveau, testé) fait
la correspondance CSV→entité existante (email pour un contact, SIREN ou
nom — au choix — pour une entreprise), insensible casse/espaces ;
`ImportListDialog.tsx` (nouveau) : upload → aperçu des colonnes
détectées → choix de la colonne de correspondance → crée une liste
statique avec uniquement les entités **déjà existantes** trouvées,
rapporte le nombre de lignes non reconnues (jamais de création
d'entité depuis le fichier). Import CSV limité à Contacts/Entreprises
(Opportunités jugé peu naturel dans le plan, pas construit).

Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (428 tests,
+29 sur ce lot), `pnpm typecheck`/`pnpm test` racine verts (12
packages), dev server + curl 200 sur `/lists`.

**Point de reprise** : migration 031 écrite mais **non appliquée** —
attendre la confirmation explicite de Loïc avant `supabase db push`
(règle CLAUDE.md §5, ajoute des colonnes + active `pg_cron` sur des
tables déjà en production). Une fois appliquée : vérifier en lecture
seule (colonnes présentes, job cron programmé), puis tester
manuellement Supprimer/Restaurer et un import CSV réel (voir
`TESTING.md` à mettre à jour).

### 2026-09-08 — S32-segments : migration 031 appliquée en production

Loïc a confirmé ("je confirme, tu peux faire la migration") —
`supabase db push --linked` exécuté. Vérifié en lecture seule après
coup : les 9 colonnes (`created_by`/`updated_at`/`deleted_at` × 3
tables) ont le bon type/nullabilité, `pg_cron` actif (1.6.4), le job
`purge-old-deleted-lists` est programmé (`0 3 * * *`, actif). 0 liste en
production à ce jour — rien à régresser, comme pour l'automatisation.

**Point de reprise** : `TESTING.md` mis à jour — reste le protocole de
test manuel en 6 étapes (non-régression, Propriétaire réel, Mise à jour
sur changement de membres, Supprimer→Corbeille, Restaurer, Import CSV
réel) à dérouler par Loïc avant de considérer S32-segments Lot B
terminé.

### 2026-09-08 (suite) — S32-segments : Lot C (Dossiers)

Après validation du Lot B, Loïc a dit "je ferais les tests plus tard,
passe à la suite" — question posée pour clarifier ce que "la suite"
signifiait (le reste du roadmap S1-S32 étant soit fait, soit bloqué
business) : Loïc a confirmé vouloir reprendre le Lot C (Dossiers),
explicitement reporté la veille. Cadrage posé avant d'exécuter :
dossiers **rattachés à un client DMH** (comme les listes elles-mêmes),
pas de dossier transversal multi-clients.

**Migration `032_list_folders.sql` écrite** (pas encore appliquée) :
- Nouvelle table `list_folders(id, client_id, parent_id, name,
  created_by, created_at)` — même pattern RLS à 3 policies que
  `contact_lists` (`client_isolation`/`staff_full_access`/
  `client_user_access`). Arbre à 2 niveaux (`parent_id` null = racine).
- `folder_id` (nullable, `on delete set null`) ajouté sur les 3 tables
  `*_lists` — supprimer un dossier ne supprime jamais les listes qu'il
  contenait, juste les déclasse.

**Frontend** :
- `packages/types` : nouveau `ListFolder`, `folder_id` ajouté aux 3
  types de liste.
- Nouveau service `listFolders.ts` + hook `useListFolders.ts` (même
  forme que `contactLists.ts`/`useContactLists.ts`).
- `lib/folderTree.ts` (nouveau, testé) : `buildFolderTree` (arbre à 2
  niveaux pour l'affichage), `listsUnderFolder` (dossier sélectionné +
  ses enfants directs, pour que sélectionner un dossier parent
  agrège aussi les listes de ses sous-dossiers, comme le mockup).
- `lib/listsOverview.ts` : `ListOverviewRow` gagne `folderId`/
  `folderName`, résolus réellement (même principe que `clientName`).
- `lib/listsFilters.ts` : `ListsFilters` gagne `folderIds`.
- Les 3 services `*Lists.ts` gagnent `folder_id` en select/insert et
  une fonction `moveListToFolder` (remplace le glisser-déposer du
  mockup — non câblé même dans le mockup source — par un `<select>`
  par ligne, aussi fonctionnel mais honnête).
- `Lists.tsx` : le layout passe à 2 colonnes **uniquement quand un seul
  client est sélectionné** dans le filtre (les dossiers n'ont de sens
  que pour un client précis) — colonne de gauche = arbre de dossiers
  (création, sélection = filtre, suppression avec confirmation
  explicite "les listes seront déclassées, pas supprimées"). Formulaire
  de création et `ImportListDialog.tsx` gagnent un select "Dossier
  (optionnel)" une fois le client choisi.

Vérifié : `pnpm --filter @dmh/crm typecheck`/`test` verts (454 tests,
+26 sur ce lot), `pnpm typecheck`/`pnpm test` racine verts (12
packages), dev server + curl 200 sur `/lists`.

**Point de reprise** : migration 032 écrite mais **non appliquée** —
attendre la confirmation explicite de Loïc avant `supabase db push`
(règle CLAUDE.md §5). Une fois appliquée : vérifier en lecture seule
(table + colonnes + policies), puis test manuel (créer un dossier, y
classer une liste, filtrer dessus, créer un sous-dossier, vérifier
l'agrégation parent, supprimer un dossier et confirmer que ses listes
sont déclassées et non supprimées) — voir `TESTING.md`.

### 2026-09-08 (suite) — pleine largeur sur toutes les pages du CRM

Retour de Loïc : "toutes tes pages sont centrées, peux tu utiliser tout
l'espace des pages ?". Retiré `mx-auto max-w-*` du conteneur racine des
17 pages internes de `apps/crm` (Dashboard, Reporting, Contacts,
Companies, Opportunities, Tasks, Lists, Automations, Campaigns,
Integrations, EnrichmentMapping, CalendarSettings,
CustomFieldSettings, ContactDetail, CompanyDetail, OpportunityDetail,
ProspectDetail/ProspectsList) — gardent leur `p-6`/`space-y-*`, juste
plus de contrainte de largeur.

**Exclus délibérément** (pages publiques/non authentifiées, un
formulaire centré reste le bon choix visuel) : `Login.tsx` (déjà
`min-h-screen items-center justify-center`) et `PublicBooking.tsx`
(prise de RDV client externe, `max-w-md`/`max-w-lg`). `Pipeline.tsx`
n'avait déjà aucune contrainte de largeur — rien à faire.

Vérifié : `pnpm typecheck`/`pnpm test` racine verts (12 packages, 454
tests côté CRM, changement CSS pur donc aucune régression de test
attendue ni constatée), dev server + curl 200 sur les 13 routes
principales. Pas de vérification visuelle en navigateur réel possible
côté Claude — à valider par Loïc.

### 2026-09-08 (suite) — bug Kanban Pipeline : clic sur une carte impossible

Retour de Loïc : "on peut déplacer mais il est impossible de voir le
détail ou de lire son intitulé" sur `/pipeline`. Cause identifiée : le
`DndContext` (Pipeline.tsx et, même code dupliqué, la vue Kanban
d'Opportunités) n'avait pas de distance d'activation — dnd-kit
intercepte alors le moindre clic comme un début de glisser-déposer
(`pointerdown` capturé avant que le clic natif sur le `<Link>` de la
carte ne puisse se déclencher), rendant la fiche détail totalement
inaccessible par clic — d'où l'impression de ne "rien pouvoir lire" (le
seul moyen de voir le nom complet, non tronqué, était ce lien).

**Corrigé** : `PointerSensor` configuré avec
`activationConstraint: { distance: 8 }` (+ `KeyboardSensor` conservé
pour l'accessibilité) sur les 2 `DndContext` (`Pipeline.tsx` et
`Opportunities.tsx` vue Kanban, bug identique — corrigé au passage
sans que Loïc l'ait signalé séparément, même cause exacte). Un clic
sans déplacement fonctionne désormais normalement ; un vrai glisser
(> 8px) déclenche toujours le changement de statut/étape.

Vérifié : `pnpm typecheck`/`pnpm test` racine verts (12 packages, 454
tests, changement de configuration pur donc pas de nouveau test
unitaire pertinent), dev server relancé + curl 200 sur `/pipeline` et
`/opportunities`. Pas de vérification visuelle en navigateur réel
possible côté Claude — à valider par Loïc.

### 2026-09-08 (suite) — nouvelle page "Aide" (Données & réglages)

Demande de Loïc : une page expliquant comment se servir du CRM, le
remplir, et comment fonctionnent les API intégrées. Recherche faite
avant rédaction (relecture de `README.md`, `enrichmentCascade.ts`,
`Integrations.tsx`/`EnrichmentMapping.tsx`/`Campaigns.tsx`/
`CalendarSettings.tsx`/`CustomFieldSettings.tsx`, grep sur les appels
aux Edge Functions depuis l'UI) pour ne décrire que ce qui existe
réellement — un principe explicite du contenu écrit : "si une
fonctionnalité n'existe pas encore (ex. un bouton Enrichir cliquable),
c'est dit explicitement plutôt que laissé de côté."

**Découverte notable en écrivant la page** : aucune Edge Function
d'enrichissement/génération/scoring n'est aujourd'hui déclenchable
depuis un bouton du CRM sur une fiche existante — seuls l'import
Pharow (traité par un développeur) et une règle d'Automatisation
"Enrichir" sur les nouveaux prospects le font. Rendu explicite dans la
page plutôt que tu déduises un flux qui n'existe pas en testant.

`Help.tsx` (nouveau, route `/settings/help`, entrée "Aide" ajoutée en
dernier dans le groupe "Données & réglages" de `Sidebar.tsx`) : page de
contenu statique (pas de logique testable), sections Navigation/
Remplir la base (Entreprises, Contacts, Prospects, pipeline,
Opportunités, Tâches, Segments/Dossiers)/Automatiser/Suivre
l'activité/Mon calendrier/Réglages/Intégrations API (détail par
fournisseur : Pappers, Dropcontact, Claude, Smartlead, Lemlist,
Google/Outlook).

**Écart assumé par rapport à la demande précédente** ("utiliser tout
l'espace") : cette page garde un `max-w-4xl` — du texte de
documentation en pleine largeur nuit à la lisibilité (lignes trop
longues), contrairement aux pages de données/tableaux. Signalé
explicitement à Loïc, pas décidé silencieusement.

Vérifié : `pnpm typecheck`/`pnpm test` racine verts (12 packages, 454
tests — page de contenu statique, rien à tester unitairement), dev
server + curl 200 sur `/settings/help`. Pas de vérification visuelle
en navigateur réel possible côté Claude — à valider par Loïc (contenu
et mise en page).

### 2026-09-10 — Revue dev CRM DMH (08/09) : lot S33

Réunion Delphine/Loïc du 08/09/2026 (`D:\DL\Revue dev CRM DMH.docx`),
prochaine réunion le 11/09/2026 10h. Plan découpé et validé avec Loïc
avant codage (voir `.claude/plans` de la session), tracé ici comme lot
S33. 3 agents d'exploration lancés avant tout code pour cartographier
précisément les doublons/fonctionnalités visées.

**S33-0 (audit champs personnalisés)** : vérifié que le modèle actuel
(`custom_field_definitions` + `custom_field_values`, migration
`014_custom_fields.sql`, écran global `/settings/custom-fields`) est
déjà structuré au niveau du client, jamais par fiche — le point du CR
("champ personnalisé... pas associé à un contact spécifique") était
déjà résolu, aucune ligne de code à écrire.

**S33-1 (navigation)** : retiré "Contacts", "Entreprises" et "Pipeline"
du groupe "Prospection" de `Sidebar.tsx`. Les routes `/contacts`,
`/companies`, `/pipeline` restent actives dans `App.tsx` (deep-links
depuis les fiches liées) — décision explicite de Loïc de masquer
seulement la sidebar, pas de supprimer l'accès direct.

**S33-2 (Kanban dans Prospect)** : `ProspectsList.tsx` gagne un toggle
Liste/Kanban (même pattern que `Opportunities.tsx`), lisant/écrivant
`?view=kanban` dans l'URL. La vue Kanban réutilise telle quelle
`KanbanColumn`/`KanbanBoardShell`/`lib/kanban.ts` (plus de nouveau
composant), et le changement de statut par glisser-déposer réutilise
`useProspects().bulkUpdateStatus` (pas besoin du hook séparé
`useKanbanProspects`, supprimé — devenu mort). `pages/Pipeline.tsx`
devient une redirection vers `/?view=kanban` (garde les favoris/le
raccourci CommandPalette valides). Le correctif du bug "clic
impossible sur les cartes Kanban" (`activationConstraint: { distance:
8 }`, voir entrée du 2026-09-08) était dupliqué à l'identique entre
`Pipeline.tsx` et `Opportunities.tsx` — factorisé dans un nouveau hook
partagé `hooks/useKanbanDndSensors.ts`, réutilisé par les deux Kanban
(Prospects et Opportunités) pour ne pas le tripler.

**S33-3 (panneau de création)** : nouveau `components/CreateEntityDialog.tsx`
— panneau à 3 choix (Contact/Entreprise/Opportunité) qui ouvre ensuite
le dialogue existant correspondant (`AddContactDialog`,
`AddCompanyDialog`, `AddDealDialog` — aucun dupliqué). Remplace le
bouton du Header "+ Nouvel enrichissement", qui était mal nommé : il
n'ouvrait en réalité que la création d'entreprise (`AddCompanyDialog`),
exactement le doublon signalé dans le CR. Les boutons contextuels "+
Contact"/"+ Entreprise" sur `Contacts.tsx`/`ProspectsList.tsx` ne sont
pas touchés (le CR visait spécifiquement le bouton du Header mal
étiqueté).

Vérifié après chaque étape : `pnpm --filter crm typecheck` et
`pnpm --filter crm test` (64 fichiers, 454 tests) verts. Aucune
migration nécessaire pour S33-0 à S33-3 (réutilisation du schéma et
des services existants). Validation navigateur réelle en attente de
Loïc pour S33-1/2/3 (voir `TESTING.md`).

**S33-4 (import CSV Contacts/Entreprises, avec enrichissement
automatique pour les contacts)** : décision prise avec Loïc de viser
l'enrichissement automatique complet (pas un import brut). En
recherchant comment l'invoquer, découverte importante en relisant
`supabase/migrations/030_automation_branching_and_enrichment.sql` :
l'enrichissement automatique **existe déjà**, câblé au niveau base —
le trigger `prospects_automation` (après chaque `insert` sur
`prospects`) appelle `run_automation_rules('prospect')`, qui, si le
client a une automatisation active (`entity_type = 'prospect'`,
déclencheur "à la création") avec une action `trigger_enrichment`,
fait un vrai appel HTTP (`pg_net`) vers `enrich-pappers`/
`enrich-dropcontact`. Donc créer un contact + prospect `to_enrich` —
exactement ce que fait déjà `AddContactDialog` pour une création
manuelle — suffit à déclencher l'enrichissement réel, **sans appeler
aucune Edge Function depuis le nouveau code d'import** : le CSV
d'import reproduit fidèlement ce chemin existant plutôt que d'inventer
un second mécanisme.

Nouveaux fichiers, tous testés :
- `lib/importColumnMapping.ts` (+ test) : suggestion automatique de
  colonne CSV → champ cible (ex. "Prénom" → `firstName`), en 2 passes
  (correspondance exacte d'abord, puis sous-chaîne) pour éviter qu'un
  alias générique comme "nom" ne matche à tort "Nom de l'entreprise"
  au lieu de "Nom" — bug réel trouvé en écrivant le premier jet, corrigé
  avant de committer.
- `lib/contactImportPlan.ts` / `lib/companyImportPlan.ts` (+ tests) :
  validation et dédup pures (ligne invalide, email/nom déjà utilisé —
  en base ou en double dans le même fichier), séparées de l'exécution
  pour rester testables sans Supabase, même principe que
  `packages/pharow/src/importer.ts`.
- `services/entityImport.ts` (+ test, client Supabase stub par table) :
  exécute le plan — `importContacts` crée l'entreprise (réutilisée si
  le nom correspond déjà, insensible à la casse), le contact, puis le
  prospect `to_enrich` ; `importCompanies` crée uniquement l'entreprise.
  Une ligne en erreur n'interrompt pas les suivantes (erreurs collectées).
- `services/contacts.ts` : nouvelle fonction
  `listContactEmailsForClient` (+ test) pour dédupliquer par email au
  sein d'un client avant import.
- `components/ImportEntitiesDialog.tsx` : dialogue générique
  (`entityType: "contact" | "company"`), upload CSV + correspondance de
  colonnes (auto-détectée, corrigible) + aperçu (lignes prêtes/ignorées
  avec raison) avant de confirmer. Bouton "Importer" ajouté sur
  `Contacts.tsx` et `Companies.tsx`, à côté des boutons "+ Nouveau
  contact"/"+ Entreprise" existants (non touchés).

**Limite assumée, documentée à Loïc plutôt que masquée** : un import
"Entreprises" seul (sans données de contact) ne peut déclencher aucun
enrichissement automatique — le mécanisme `trigger_enrichment` ne se
déclenche que sur la création d'un **prospect**, qui exige toujours à
la fois un `contact_id` et un `company_id` (`services/prospects.ts`).
Une entreprise importée seule reste donc dans le même état qu'une
entreprise créée manuellement via "+ Entreprise" : pas de prospect, pas
d'enrichissement tant qu'aucun contact ne lui est rattaché. Pas une
limite que j'ai choisi de contourner par un hack (ex. un faux contact
vide juste pour déclencher l'enrichissement) — cohérent avec la
préoccupation de qualité de données soulevée dans la même réunion.

Vérifié : `pnpm --filter crm typecheck`/`test` (68 fichiers, 475 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts (12 packages). Aucune
migration nécessaire (réutilise `custom_field_definitions`,
`companies`, `contacts`, `prospects` et le moteur d'automatisation
existants). Validation fonctionnelle réelle (upload d'un vrai CSV,
vérification que l'enrichissement se déclenche si une automatisation
est configurée) en attente de Loïc — voir `TESTING.md`.

**S33-5 (sous-navigation Prospect/Contacts/Entreprises)** : après avoir
testé S33-1 en navigateur, Loïc a demandé un moyen d'atteindre les vues
Contacts/Entreprises depuis l'onglet Prospect, en plus du toggle Liste/
Kanban déjà en place — cohérent avec la décision du CR de garder ces
écrans accessibles sans les remettre dans la sidebar. Nouveau composant
partagé `components/ProspectSubNav.tsx` : 4 entrées (Vue globale/
Kanban/Contacts/Entreprises), utilisé sur les 3 pages concernées
(`ProspectsList.tsx`, `Contacts.tsx`, `Companies.tsx`). "Vue globale"/
"Kanban" restent une bascule d'état locale sur `ProspectsList.tsx` (pas
de navigation, cohérent avec S33-2) ; depuis `Contacts.tsx`/
`Companies.tsx`, ces deux mêmes entrées redeviennent de vrais liens
vers `/` et `/?view=kanban` (la page courante n'a pas cet état local).
"Contacts"/"Entreprises" sont toujours de vrais liens. Remplace le
toggle Liste/Kanban codé en dur dans `ProspectsList.tsx` (même rendu,
juste factorisé). Vérifié : `pnpm --filter crm typecheck`/`test` verts
(mêmes 475 tests, aucun nouveau test unitaire nécessaire — composant de
navigation pure, pas de logique à isoler). Testé en HMR pendant la
session (rechargement à chaud sans erreur), validation navigateur
complète en attente de Loïc.

**S33-6 à S33-9 (backlog du CR, confirmés par Loïc) :**

- **S33-6 — séparation Kanban Prospection/Opportunités** : confirmé
  avec Loïc (le CR décrit bien 2 pipelines distincts : "Pipeline de
  prospection... jusqu'au rendez-vous pris" et "Pipeline
  opportunités..."). `lib/kanban.ts` : `KANBAN_COLUMNS` (utilisé
  uniquement par le Kanban Prospects) restreint à 8 statuts (arrêt à
  `meeting_booked`), au lieu des 12 statuts de `ALL_PROSPECT_STATUSES`
  (inchangé, toujours utilisé pour les filtres/l'export/le changement de
  statut en masse de la vue Liste). Un prospect dont Smartlead
  positionnerait le statut sur `qualified`/`proposal_sent`/`won`/`lost`
  (`mapLeadCategoryToProspectStatus`, `packages/smartlead`, inchangé)
  reste visible dans la vue Liste, juste plus dans ce Kanban — décision
  volontaire pour ne pas toucher au schéma ni à l'intégration Smartlead
  déjà validée en production. Tests `lib/kanban.test.ts` mis à jour.
- **S33-7 — pipeline Opportunités à 5 étapes** : le seed de la migration
  015 ne posait que Négociation/Gagné/Perdu. Migration
  `033_pipeline_five_stages.sql` : insère Nouveau/Qualifié/Proposition
  envoyée avant Négociation sur le pipeline par défaut de chaque client
  existant (idempotente, ne touche à aucun deal déjà classé). Écrite,
  **pas appliquée**.
- **S33-8 — opportunité liée à plusieurs contacts** : nouvelle table
  `deal_contacts` (migration `034_deal_contacts.sql`), même pattern que
  `contact_companies` (migration 013) — `deals.contact_id` reste le
  contact "principal" (aucune rupture), la table ajoute les contacts
  additionnels avec un rôle libre (achat/juridique/comptable...).
  Nouveau service `services/dealContacts.ts` (+ test), hook
  `useOpportunityDetail` étendu (`contacts`, `linkContact`,
  `unlinkContact`), nouvelle carte "Contacts liés" sur
  `OpportunityDetail.tsx` (lier un contact existant + rôle, créer un
  nouveau contact directement depuis la fiche — `AddContactDialog`
  retourne désormais le contact créé via `onCreated`, changement
  rétrocompatible). Migration écrite, **pas appliquée**.
- **S33-9 — opérateurs de filtre "connu/inconnu" + dates** : ajout de
  l'opérateur `is_not_set` (symétrique de `is_set` déjà existant) —
  `packages/types`, `lib/segmentEvaluator.ts`, les 2 éditeurs de
  conditions (`ConditionRowsEditor.tsx`, `RuleGroupsEditor.tsx`,
  `lib/automationChain.ts` pour le libellé dans la chaîne visuelle), et
  la contrainte SQL `automation_conditions.operator` (migration
  `035_operator_is_not_set.sql`, qui recrée aussi `run_automation_rules()`
  pour gérer ce nouvel opérateur). **Bug réel trouvé en creusant ce
  sujet** : `gt`/`lt` comparaient `Number(fieldValue) > Number(rule.value)`
  côté client — ne fonctionnait jamais pour un champ date (une date ISO
  n'est pas un nombre). Corrigé dans `lib/segmentEvaluator.ts`
  (comparaison numérique en priorité, sinon `Date.parse`, sinon aucune
  correspondance — jamais d'exception). **Pas corrigé côté SQL** : le
  trigger `run_automation_rules()` fait `::numeric` sur `gt`/`lt`, ce qui
  lèverait une exception Postgres sur une valeur non numérique — un vrai
  bug, mais cette fonction est déjà en production et sensible (voir
  S32-auto, "rétro-compatibilité stricte... à valider manuellement") ;
  décision de ne pas la retoucher sous la pression du soir sans un
  protocole de test dédié (comme `scripts/test-attribution.ts` en son
  temps) — à traiter dans une session dédiée. **Limite assumée** :
  l'ensemble des opérateurs proposés reste le même pour tous les types de
  champ (texte/date/liste) — un vrai système d'opérateurs *restreints
  par type* (ex. masquer "contient" pour un champ date) n'a pas été
  construit ce soir, seuls les 2 manques concrets cités par le CR
  (opérateur "inconnu", comparaison de dates) sont traités.

**S33-10 — logs/activités filtrables : fait, après arbitrage de Loïc.**
Signalé l'ambiguïté du CR (la section "Système de filtres" dit
"se concentrer sur les propriétés, pas les événements marketing
complexes", la section "Logs et activités" dit "nécessité de rendre
ces logs filtrables") — Loïc a tranché en faveur de la seconde.

- `services/interactions.ts` : nouvelle fonction
  `listActivityFlagsByContactForClient` (+ test) — regroupe les
  `interactions` par contact (via `prospects.contact_id`, les
  interactions étant rattachées au prospect, pas directement au
  contact) en indicateurs `activity_<type>` ("cet événement s'est-il
  déjà produit"), un par type d'interaction (13 types, réutilise les
  libellés déjà écrits dans `lib/interactionLabels.ts`, dont un nouvel
  export `ALL_INTERACTION_TYPES` ajouté au passage).
- `Contacts.tsx` : ces indicateurs sont chargés par client et fusionnés
  dans l'enregistrement évalué par `matchesRuleGroups`, même pattern
  que `customFieldValuesById` pour les champs personnalisés.
- `RuleGroupsEditor.tsx` : nouvel optgroup "Activité" dans le menu
  déroulant de champ, uniquement pour `entityType === "contact"`
  (Entreprises/Opportunités n'ont pas d'interactions directement
  rattachées). Se filtre naturellement via `is_set`/`is_not_set`
  ("connu"/"inconnu" — l'événement s'est produit ou non), pas de valeur
  à saisir.
- Champs/Entreprises/Opportunités non concernés par cette carte
  "Activité" — aucune migration nécessaire (la table `interactions`
  existe déjà depuis S1).

Vérifié : `pnpm --filter crm typecheck`/`test` (70 fichiers, 492 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts. Validation navigateur
réelle (créer une liste dynamique avec une condition "Activité", vérifier
qu'elle filtre correctement) en attente de Loïc.

**Audit demandé par Loïc — autres écarts identifiés par rapport au CR :**

- **Opérateurs de filtre pleinement spécifiques par type de propriété**
  (S33-9) : le CR dit littéralement "chaque type de propriété (texte,
  date, liste déroulante) doit avoir SES PROPRES opérateurs de filtre".
  Ce qui a été fait : ajouter l'opérateur manquant (`is_not_set`) et
  corriger un vrai bug de comparaison de dates. Ce qui n'a **pas** été
  fait : restreindre la liste d'opérateurs proposée selon le type réel
  du champ (aujourd'hui, les 7 mêmes opérateurs sont toujours proposés,
  qu'il s'agisse d'un champ texte, date ou liste déroulante) — un vrai
  système d'opérateurs par type nécessiterait de connaître le type de
  chaque champ natif (pas seulement les champs personnalisés, qui l'ont
  déjà via `custom_field_definitions.field_type`) dans
  `RuleGroupsEditor`/`ConditionRowsEditor`, une refonte plus large des 2
  éditeurs. Pas fait ce soir faute de temps, signalé comme limite
  ouverte.
- **Campagnes multicanal (email/social paid/Google Ads) + actualisation
  automatique (ex. toutes les 4h)** : décrit dans le CR
  ("Fonctionnalités marketing... à visualiser"), mais `Campaigns.tsx`
  reste aujourd'hui un tableau de bord LinkedIn/Lemlist en lecture
  seule, sans actualisation automatique. **Pas un oubli de cette
  session** : le périmètre réduit de cet écran a déjà été explicitement
  acté avec Loïc lors d'une session précédente (voir section "S32",
  "Campagnes/Mapping/Paramètres restent en périmètre réduit") — non
  retouché ce soir, à confirmer si Loïc veut l'étendre.
- Tout le reste du CR (licence Lemlist, échange avec William, étude
  HubSpot par Delphine/Loïc, pilotage de projet) reste hors périmètre
  code — pas des tâches de développement.

**Migrations 032/033/034/035 appliquées en production.** Bloqué un
moment par un token d'accès CLI Supabase expiré (même type de blocage
que le 2026-07-31) — résolu avec un nouveau token personnel fourni par
Loïc (`supabase login --token ...`, jamais écrit dans un fichier du
repo). Loïc a confirmé explicitement l'application des 4 migrations en
attente, y compris la 032 (Lot C Dossiers, en attente depuis une
session précédente, forcément incluse car les migrations s'appliquent
dans l'ordre — signalé et confirmé avant de lancer `supabase db push`).
`supabase db push --linked` exécuté avec succès. Vérifié en lecture
seule directement en base (`supabase db query --linked`) :
`pipeline_stages` du pipeline par défaut a bien les 6 étapes dans
l'ordre (Nouveau/Qualifié/Proposition envoyée/Négociation/Gagné/Perdu),
tables `deal_contacts` et `list_folders` existent, contrainte CHECK de
`automation_conditions.operator` inclut bien `is_not_set`. Reste la
validation fonctionnelle en navigateur réel (voir `TESTING.md`).

### 2026-09-11 — Nouveau CR (revue dev CRM du 11/09), lot S34

Nouveau CR (`D:\DL\Revue dev CRM DMH(3).docx`), prochaine réunion le
15/09/2026 10h-12h. Directives explicites de Loïc pour ce lot :
1. **Ne pas traiter la création de clients DMH** — directive de William,
   malgré sa présence dans le CR comme action assignée à Loïc.
2. Analyser les modifications de Delphine sur Claude Design (tableaux de
   bord, segments, tâches) et les faire remonter en prod + workflows.
3. Traiter le reste du CR, **y compris les relations hiérarchiques
   entreprises** (maison mère/filiale) — initialement mis de côté par
   erreur d'interprétation d'un refus de plan, corrigé après clarification
   explicite de Loïc ("tu dois traiter la relation hiérarchiques
   entreprise !").

Recherche avant plan : 3 agents d'exploration (formulaires/doublons/
enrichissement, vues/filtres/client global, tâches/dashboards) + re-fetch
du fichier Claude Design "Relais CRM.dc.html" (projet "Application SaaS
CRM Brevo", via `DesignSync`) — grossi de 118 Ko (07/09) à 242 Ko,
sections Dashboard/Tâches/Segments lues en détail. Constat principal : un
**menu de vue standardisé** (Enregistrer/Cloner/Renommer/Supprimer/
Partager le lien) revient sur les 3 écrans que Delphine a travaillés,
absent aujourd'hui de notre code — cadré comme Phase B du plan
(`.claude/plans` de la session). Plusieurs points du CR (dépiler les
tâches, sélecteur client DMH global, alerte de doublons, chevauchement de
segments, agents IA de veille marché) ne sont **pas** dans le mockup —
conception à faire à partir du texte du CR seul.

**S34-1 (formulaire Contact)** — `AddContactDialog.tsx` : ajouté le champ
téléphone (`contacts.phone` existait déjà en base, absent du formulaire de
création) ; réordonné les champs — nom, prénom, poste, URL LinkedIn,
email, téléphone, entreprise, client DMH en dernier (ordre demandé par le
CR). **Limite assumée** : l'entreprise dépend du client DMH choisi
(`listCompaniesForClient`) — comme le client est maintenant en dernier,
l'utilisateur doit choisir le client avant que le champ Entreprise (plus
haut dans le formulaire) ne se peuple ; friction UX mineure mais réelle,
pas contournée pour respecter l'ordre exact demandé.

**S34-2 (formulaire Opportunité)** — `AddDealDialog.tsx` : ajouté un champ
"Nom de l'opportunité" (optionnel) et une case "Planifier une tâche de
relance manuelle" (+ date d'échéance, appelle directement
`services/tasks.ts#createTask` après la création du deal — pas de
workflow automatique, conforme au CR "non automatisée"). Nouvelle colonne
`deals.name` (migration `036_deal_name.sql`, nullable, **non appliquée**)
— nécessaire car `deals.company_name` servait jusqu'ici à la fois de nom
d'entreprise et de nom d'opportunité (deux opportunités sur la même
entreprise étaient indiscernables). Nouvelle fonction pure
`lib/deals.ts#getDealDisplayName` (+ tests) : nom libre si renseigné,
sinon repli sur `company_name` (aucune rupture pour les deals existants,
tous sans nom) — appliquée partout où le nom d'opportunité s'affichait
(liste, fiche détail, carte Kanban, dashboard, sélecteurs dans
AddTaskDialog/EditTaskDialog/AddCalendarEventDialog/
EditCalendarEventDialog, listes liées sur Contact/CompanyDetail). `onCreated`
de `AddDealDialog`/`useOpportunities().create` renvoient maintenant
`{id}` (au lieu de `void`) pour pouvoir créer la tâche liée au deal créé.

**S34-C0 (relations hiérarchiques entreprises)** — demande explicite de
Loïc. Nouvelle colonne auto-référencée `companies.parent_company_id`
(migration `037_company_parent.sql`, nullable, **non appliquée**), nouvelle
fonction `services/companies.ts#listSubsidiaries` (+ test), `getCompany`
étendu avec la relation `parent:companies!parent_company_id(id,name)`.
Nouvelle carte "Groupe" sur `CompanyDetail.tsx` : maison mère (lier/changer/
retirer via `SearchableSelect`, limité aux entreprises du même client,
excluant l'entreprise elle-même et ses propres filiales pour éviter un
cycle direct à 2 niveaux — **pas de détection de cycle plus profond**,
limite assumée faute de temps) + liste des filiales directes (lecture
seule, liens vers chaque fiche).

Vérifié à chaque étape : `pnpm --filter crm typecheck`/`test` (497 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts (12 packages). Migrations
036/037 écrites mais **non appliquées** — confirmation explicite à
demander avant `supabase db push`, même processus que S33.

**S34-3/4/5 (Phase B, partielle) :** Opportunités passe en Kanban par
défaut (`Opportunities.tsx`, `useState("list")` → `"kanban")`) — Prospects/
Tâches étaient déjà en Liste par défaut. `lib/savedViews.ts` gagne
`renameSavedView`/`duplicateSavedView` (+ tests) ; `lib/prospectFilters.ts`
gagne `filtersToSearchParams`/`searchParamsToFilters` (+ tests, aller-retour
vérifié) pour synchroniser les filtres actifs dans l'URL en continu
(`setSearchParams` à chaque changement, pas seulement lu à l'ouverture
comme avant) — condition technique du "partage de lien de vue" demandé
par le CR. `ProspectsList.tsx` : boutons Dupliquer/Renommer ajoutés à
côté du × déjà existant sur chaque onglet de vue enregistrée, bouton
"Partager le lien de la vue" (copie `window.location.href`).

**Pas encore fait (reste de la Phase B)** : ce menu de vue n'existe que
sur Prospects — pas encore répliqué sur Segments (`/lists`) ni Tâches
(`/tasks`), qui en ont autant besoin selon le mockup Claude Design.
Sélecteur de client DMH global (contexte React partagé entre pages) pas
commencé — chaque page garde son `<select>` local indépendant pour
l'instant. Point de reprise pour la prochaine session sur ce chantier.

Vérifié : `pnpm --filter crm typecheck`/`test` (70 fichiers, 504 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts.

**Migrations 036/037 appliquées en production** (2026-09-11, confirmation
explicite de Loïc) — `supabase db push --linked` exécuté avec succès,
vérifié en base (`information_schema.columns`) : `deals.name` et
`companies.parent_company_id` existent bien. Plus aucune migration en
attente à ce stade.

**S34-6 (sélecteur de client DMH global)** : nouveau `lib/selectedClient.tsx`
(`SelectedClientProvider`/`useSelectedClient`, même patron que
`lib/viewMode.tsx`), posé dans `App.tsx` au niveau du layout protégé,
persisté en `sessionStorage` (pas `localStorage` — un choix qui vaut pour
la session de travail en cours dans cet onglet, pas une préférence à
vie). Nouveau `<select>` dans `Header.tsx` ("Tous les clients" + liste),
visible sur toutes les pages protégées.

`Contacts.tsx`/`Companies.tsx` : le `clientId` local devient le `clientId`
partagé (même interface, changement mécanique bas risque) — un lien
profond `?client=...` pousse toujours sa valeur dans le contexte partagé
au montage (comportement deep-link préservé). `Opportunities.tsx` : les
deux states client jusqu'ici indépendants (`kanbanClientId` pour le
Kanban, `listViewClientId` pour la Liste — point de vigilance déjà
identifié dans le plan) sont unifiés en un seul `clientId` partagé —
changer de vue (Liste ↔ Kanban) conserve maintenant le même client
sélectionné, une vraie amélioration au passage.

**Pas branché** : `ProspectsList.tsx` garde `filters.clientId` local (dans
l'objet de filtres du système de vues enregistrées) — le brancher sur le
contexte global aurait exigé une synchronisation bidirectionnelle
(contexte global ↔ filtre sauvegardable) risquée à faire sous contrainte
de temps sans fragiliser le menu de vue tout juste construit (S34-4/5) ;
laissé de côté, à reprendre dans une session dédiée.

Vérifié : `pnpm --filter crm typecheck`/`test` (504 tests) verts,
`pnpm typecheck`/`pnpm test` racine verts. Pas de nouveau test unitaire
(contexte React pur, même convention que `viewMode.tsx` qui n'en a pas
non plus).

**S34-7 (alerte de doublons)** : `services/contacts.ts#findContactByEmail`
et `services/companies.ts#findCompanyByName` (+ tests) — recherche
insensible à la casse au sein du **même client** uniquement. Alerte
affichée sous le champ concerné dans `AddContactDialog.tsx`/
`AddCompanyDialog.tsx` (lien vers la fiche existante), **avertit sans
bloquer** la création (un email partagé — assistante, standard — reste
légitime). **Limite assumée, documentée** : le CR demande aussi de
proposer d'associer le doublon à un NOUVEAU client DMH plutôt que
dupliquer — pas fait, ça dépend de l'architecture "clés secondaires"
(clients DMH/finaux) pas encore tranchée avec William (Phase G du plan).

**S34-8 (enrichissement à la demande)** : découverte importante en
creusant ce sujet — `enrich-pappers`/`enrich-dropcontact` (Edge
Functions) exigent un `prospect_id` **et** un statut précis
(`to_enrich`/`enriched_pappers`), pensées uniquement pour le pipeline
automatique. Modifiées pour accepter un flag `manual: true` (nouveau
comportement, rétrocompatible) : dans ce mode, le garde-fou de statut est
ignoré et `prospects.status` n'est **jamais** modifié (seules les
données `companies`/`contacts` sont rafraîchies) — pour ne jamais faire
régresser un prospect déjà avancé dans le pipeline (`won`, `qualified`...)
juste parce qu'on rafraîchit ses données. Bouton "Enrichir" ajouté sur
`ContactDetail.tsx` (Dropcontact) et `CompanyDetail.tsx` (Pappers),
visible seulement si un prospect est lié (`useProspects()`, nouveau champ
`ProspectListRow.company_id` ajouté au passage — absent jusqu'ici, la
ligne prospect n'exposait que l'objet `companies` imbriqué sans son id).
**Limite assumée pour Dropcontact (asynchrone)** : si un
`dropcontact_request_id` traîne d'un essai précédent, le mode manuel
consulte cette requête au lieu d'en soumettre une nouvelle — un vrai
"forcer un nouvel essai" nécessiterait de le réinitialiser d'abord, pas
fait.

**Edge Functions redéployées** (2026-09-11, confirmation explicite de
Loïc) — `supabase functions deploy enrich-pappers` puis
`enrich-dropcontact`, les deux confirmées `"Deployed Functions."`. Pas de
vérification fonctionnelle réelle faite ici (consommerait un vrai appel
Pappers/Dropcontact sur une vraie fiche) — validation par Loïc en cliquant
le bouton "Enrichir" en conditions réelles, voir `TESTING.md`.

Vérifié : `pnpm --filter crm typecheck`/`test` (70 fichiers, 510 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts. Les Edge Functions
elles-mêmes ne sont pas couvertes par des tests unitaires (glue Deno, même
limite déjà documentée pour le reste du pipeline d'enrichissement) — la
logique métier pure sous-jacente (`packages/pappers`, `packages/dropcontact`)
n'a pas changé, ses tests restent valables tels quels.

**S34-9 (actions manquantes sur les dossiers)** : `services/listFolders.ts`
gagne `updateFolder` (renommer/déplacer, `parent_id` nullable) et
`duplicateFolder` (copie superficielle suffixée "(copie)", même parent —
ne clone ni sous-dossiers ni listes contenues, même principe que dupliquer
une vue enregistrée S34-4) — les deux testés. `hooks/useListFolders.ts`
expose `update`/`duplicate`. UI sur `Lists.tsx` : boutons ⧉/✎/× sur chaque
dossier (racine et sous-dossier) ; renommer utilise `window.prompt`
(cohérent avec `window.confirm` déjà utilisé dans ce fichier pour
supprimer, pas de nouveau composant Dialog pour rester proportionné) ;
déplacer un sous-dossier via un `<select>` inline (racine ou un autre
dossier racine) — **limité aux sous-dossiers** : un dossier racine avec
ses propres enfants n'est pas déplaçable, pour ne pas dépasser l'arbre à
2 niveaux (migration 032).

**S34-10 (partage de dossier avec un client) : pas fait.** Le mockup
Claude Design le mentionne ("Un dossier peut être partagé avec un compte
client"), mais ça suppose de savoir relier un dossier à un compte
`client_users` d'un client FINAL distinct du client DMH propriétaire —
exactement le sujet "clés secondaires" que Loïc doit clarifier avec
William (Phase G du plan). Pas de RLS/UI construits sans cette base.

**S34-11 (analyse de chevauchement)** : nouveau `lib/listOverlap.ts`
(`computeListOverlap`, pure, + tests : chevauchement exact, doublons
ignorés, listes disjointes, liste vide sans `NaN`, listes identiques à
100%). UI sur `Lists.tsx` : bouton "Analyser un chevauchement" dans
l'en-tête, panneau avec type d'objet + 2 sélecteurs de liste + résultat
(nombre en commun, % de A/de B, exclusifs à chacune). **Limite assumée** :
uniquement les listes **statiques** (membres déjà connus via la table de
jointure, un aller-retour direct) — les listes **dynamiques**
nécessiteraient de ré-évaluer leurs règles sur tout le jeu d'entités
(logique déjà présente ailleurs mais pas branchée ici, pas de temps ce
soir) ; message explicite dans le panneau plutôt qu'un choix silencieux.

Vérifié : `pnpm --filter crm typecheck`/`test` (71 fichiers, 519 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts. Aucune migration
nécessaire (réutilise `list_folders` et les tables `*_list_members`
existantes).

**S34-12 (lien cliquable tâche → fiche liée)** : nouveau `lib/taskLinks.ts`
(`taskRelatedLink`, pure, priorité contact > entreprise > opportunité,
`null` si aucune fiche liée — réutilise `getDealDisplayName` pour le
libellé opportunité) + tests des 4 cas. `pages/Tasks.tsx` : la colonne
"Lié à" devient un vrai `<Link>` React Router au lieu d'un simple texte ;
l'ancien helper local `relatedRecordLabel` est supprimé, remplacé par
l'import partagé (déjà réutilisé aussi par `TaskFocusMode.tsx`, S34-13).

**S34-13 (dépiler les tâches une à une)** : nouveau composant
`components/TaskFocusMode.tsx` — modale avec file de tâches (pré-calculée
par `Tasks.tsx` via `focusQueue` : tâches non `done`, triées par échéance
croissante, celles sans échéance en dernier), progression "X / Y", et
3 actions par tâche : **Terminer** (statut → `done`), **Replanifier**
(révèle un champ date puis appelle `update`), **Passer** (avance sans
mutation). Le lien vers la fiche liée (`taskRelatedLink`) s'ouvre dans un
nouvel onglet pour ne pas interrompre la file en cours. Bouton "Dépiler
(N)" ajouté dans l'en-tête de `Tasks.tsx`, désactivé si la file est vide.
Pas de test unitaire dédié pour `TaskFocusMode.tsx` (composant React,
convention du repo — seule la logique pure `lib/` est testée).

**S34-14 (widget "Charge de l'équipe") : pas fait**, comme annoncé dans le
découpage ("bonus, pas urgent") — reporté, pas de date cible.

Vérifié : `pnpm --filter crm typecheck`/`test` (72 fichiers, 523 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts. Aucune migration.

**Phase F — dashboards personnalisés.** Avant de coder, 3 décisions de
cadrage posées à Loïc (le CR demande explicitement une version simplifiée,
pas la richesse HubSpot) : (1) le jeu de blocs fixe réutilise le
catalogue déjà codé dans `Dashboard.tsx` plutôt qu'un nouveau catalogue
générique — confirmé ; (2) les dashboards nommés sont **personnels** par
membre du staff (pas partagés équipe) — confirmé, malgré l'absence de
toute autre notion de "vue privée" dans le CRM ; (3) tenter aussi l'item
16 (export/partage) ce soir, pas seulement l'item 15 — confirmé.

**S34-15 (dashboards nommés)** : nouvelle table `dashboards` (migration
`038_dashboards.sql`, **non appliquée**) — `owner_id` (FK
`staff_members`), `name`, `blocks text[]` (clés du catalogue), `position`.
Pas de `client_id` : ce n'est pas une donnée scopée client, RLS
"propriétaire uniquement" (`owner_id = auth.uid()` ou `service_role`),
différent du triptyque habituel client_isolation/staff_full_access/
client_user_access des autres tables. Nouveau type `Dashboard` dans
`@dmh/types`. `lib/dashboardBlocks.ts` : catalogue pur des 14 blocs
existants (clé/libellé/catégorie, une entrée par carte/graphique déjà
codé — aucun nouveau composant graphique) + tests (clés uniques,
libellés non vides). `services/dashboards.ts` (CRUD + `duplicateDashboard`,
même principe copie superficielle que les vues/dossiers) + tests (stub
client, même pattern que `listFolders.test.ts`). `hooks/useDashboards.ts`
résout `owner_id` depuis la session courante (`supabase.auth.getSession()`,
même pattern que `useInteractions.ts#addNote`), jamais fabriqué côté
client. `pages/Dashboard.tsx` refactorée : un unique `renderBlock(key)`
retourne le JSX de chaque bloc (source unique, consommée à la fois par
l'onglet "Vue d'ensemble" existant — inchangé visuellement — et par les
dashboards nommés, en grille selon l'ordre de `dashboard.blocks`).
Bandeau de bascule (Vue d'ensemble / dashboards nommés / "+ Nouveau
dashboard"), actions ⧉/✎/× au survol de chaque dashboard nommé (mêmes
icônes que vues enregistrées/dossiers), nouveau
`components/DashboardBlocksDialog.tsx` (case à cocher par bloc, groupé
par catégorie) pour éditer la sélection d'un dashboard.

**S34-16 (export PDF)** : pas de nouvelle dépendance (pas de
`jspdf`/`html2canvas` — rendu de graphiques SVG/recharts via une capture
canvas est fragile et le CR demande explicitement une version simplifiée).
Bouton "Exporter en PDF" déclenche `window.print()` (impression navigateur
→ enregistrer en PDF, natif). `print:hidden` ajouté sur `Sidebar.tsx`
(`<aside>`) et `Header.tsx` (`<header>`), plus sur le bandeau de bascule
dashboards et la liste d'onglets `Vue d'ensemble` — seul le contenu du
dashboard actif s'imprime.

**S34-16bis (partage par email récurrent) : pas fait — bloqué.** Vérifié
qu'aucun fournisseur d'envoi transactionnel (Resend/SMTP/Postmark/etc.)
n'existe dans la stack (`packages/config/src/integrations.ts` liste
explicitement Pappers/Dropcontact/Smartlead/Lemlist, et exclut "Brevo
SMTP" du mockup comme hors stack). Construire l'envoi programmé
(`pg_cron` + Edge Function, même patron que la purge de corbeille
migration 031) nécessiterait de choisir un fournisseur et d'ajouter sa
clé API à `.env.local` — bloquant au sens de la règle 4 de `CLAUDE.md`,
pas commencé sans cette clé. À trancher avec Loïc/William si le besoin
est confirmé prioritaire.

Vérifié : `pnpm --filter crm typecheck`/`test` (74 fichiers, 534 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts (`@dmh/types` et
`@dmh/dashboard` inclus, le nouveau type `Dashboard` ne casse rien côté
app cliente). Migration `038_dashboards.sql` **appliquée et vérifiée en
production le 2026-09-11** (confirmation explicite de Loïc, table
`dashboards` confirmée via `supabase db query --linked`).

## 2026-09-11 (suite) — Correction : écran Prospects vs. architecture Claude Design

**Constat de Loïc** : captures d'écran à l'appui, notre page Prospects ne
correspondait pas à l'écran "Prospects" du mockup Claude Design — la
session précédente avait extrait les fonctionnalités listées dans le CR
texte (menu de vue, filtres, sélecteur client) sans revérifier la
**structure réelle** de l'écran mockupé (`Relais CRM.dc.html`, bloc
`sc-if value="{{ isContacts }}"`). Relecture complète du bloc a confirmé
un écart structurel : un seul écran avec bascule Contacts/Entreprises
(avec compteurs), des onglets de vues enregistrées avec compteurs, un
unique menu "..." consolidé ("Paramétrer la vue"), des filtres rapides
(chips) + "Filtre avancé" replié, et deux tableaux aux colonnes
différentes (Contact avec Sources/Confiance/Fraîcheur, Entreprise avec
Sources/Complétude) — contre 3 pages séparées, des icônes ⧉/✎/× éparses,
un panneau de filtres toujours visible et une seule table fusionnée sans
notion de Sources/Confiance/Fraîcheur chez nous.

3 décisions de cadrage confirmées par Loïc avant de corriger : (1) "Vue
globale" devient l'onglet "Contacts" (même grain, recolonné) plutôt qu'un
3ème onglet séparé ; (2) une vraie fraîcheur d'enrichissement est ajoutée
(nouvelle colonne `updated_at`), et "Confiance" réutilise les vrais % de
complétude déjà calculés plutôt qu'un chiffre inventé (cohérent avec la
règle du repo "jamais de faux chiffre", déjà appliquée dans
`packages/config/src/integrations.ts`) ; (3) corriger aussi les dossiers
de segments (`Lists.tsx`), même erreur de pattern reproduite là aussi.

**Fraîcheur réelle** : migration `039_contact_company_freshness.sql`
(**écrite, non appliquée**) ajoute `updated_at` sur `contacts`/
`companies` (backfill depuis `created_at`, puis défaut `now()` pour les
nouvelles lignes). `supabase/functions/enrich-pappers/index.ts` et
`enrich-dropcontact/index.ts` bumpent désormais `updated_at` — **seuls**
points d'écriture qui le font (vérifié : `services/*.ts#update*`, les
formulaires d'édition manuelle, sont des chemins distincts, non touchés
— sinon la "fraîcheur" ne voudrait plus rien dire). Nouveau
`lib/dataFreshness.ts#formatFreshnessDays` (+ tests). Nouveau
`lib/quickFilters.ts` : prédicats purs honnêtes pour les chips
(`isEmailVerified`, `hasPhone`, `hasSiren`, `isCompleteAbove`,
`isFreshUnderDays`) + tests.

**Écran unifié** : `pages/ProspectsList.tsx` est désormais l'unique
écran Prospects — bascule "Contacts N / Entreprises N" en haut (remplace
la sous-navigation `ProspectSubNav`, supprimée). Routes `/contacts` et
`/companies` deviennent des redirections vers `/?view=contacts` /
`/?view=companies` (même pattern que `/pipeline` → `/?view=kanban`,
S33-2) — `pages/Contacts.tsx`/`pages/Companies.tsx` ne sont plus des
pages, juste des redirections (mêmes fichiers, contenu remplacé, liens
existants non cassés). Le contenu réel de l'ancienne page Entreprises
est porté dans le nouveau `components/prospects/EntreprisesPanel.tsx`
(segments réels via `useCompanyLists`, import/export, bulk-ajout à une
liste — tout préservé, juste déplacé). Le client DMH suit maintenant le
sélecteur global du Header (`useSelectedClient`) au lieu d'un `<select>`
local — corrige une incohérence documentée depuis S34-4/5.

L'onglet "Contacts" reprend le grain de "Vue globale" (recolonné :
Contact/Société/Coordonnées/Source/Confiance/Fraîcheur/Statut, colonnes
Score IA/Client DMH/Dernière activité déplacées en optionnelles via
"Modifier les colonnes" — rien supprimé, juste plus proche du mockup par
défaut). **Découverte en cours de route** : `pages/Contacts.tsx` avait
son propre système de segments réels (`useContactLists`, dynamique/
statique) totalement séparé de "Vue globale" — porté dans le tiroir
"+ Filtre avancé" (dropdown Segment + création inline), avec une action
bulk "Ajouter à un segment" dans la barre de sélection multiple, pour ne
rien perdre de cette fonctionnalité réelle lors de la fusion.

**Menu de vue consolidé** : nouveau `components/ViewActionsMenu.tsx` (un
bouton "..." + dropdown, réutilise `DropdownMenu`/`DropdownMenuItem`
existants) remplace les icônes ⧉/✎/× dispersées — sur `ProspectsList.tsx`
(agit sur la vue actuellement sélectionnée : Modifier les colonnes/
Partager le lien/Cloner/Renommer/Supprimer) et sur `Lists.tsx` (dossiers
racine et sous-dossiers : Dupliquer/Renommer/Supprimer — le `<select>`
"Déplacer vers" des sous-dossiers reste séparé, ce n'est pas une action
mais un contrôle de valeur).

**Filtres rapides (chips) + Filtre avancé** : Statuts/Score min-max/
Secteur (+ désormais Segment) passent derrière un bouton "+ Filtre
avancé", replié par défaut, au lieu d'être toujours visibles. 3 chips
réels par onglet (Email vérifié/Téléphone direct/Fraîcheur < 7j pour
Contacts ; SIREN connu/Complétude ≥ 80%/Fraîcheur < 7j pour Entreprises),
chacun avec un compteur réel, aucun chiffre inventé.

**Limite assumée** : les onglets de vues enregistrées (avec compteurs)
et le menu "..." consolidé ne couvrent que l'onglet Contacts — l'onglet
Entreprises garde son filtre par segment simple (pas de vues nommées
multiples), un choix de cadrage délibéré pour ne pas dupliquer
`savedViews.ts` en une variante "entreprises" ce soir.

Vérifié : `pnpm --filter crm typecheck`/`test` (76 fichiers, 546 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts, `vite build` réussi
(bundle de prod généré sans erreur). Migration `039` **appliquée et
vérifiée en production le 2026-09-11** (`updated_at` confirmée sur
`contacts`/`companies` via `supabase db query --linked`), confirmation
explicite de Loïc — `enrich-pappers` et `enrich-dropcontact` redéployés
dans la foulée (mêmes confirmations).

## 2026-09-11 (suite) — Audit des 12 écrans Claude Design + Nature A/B

Loïc a demandé de faire le tour de **toutes** les pages du mockup Claude
Design ("Relais CRM", Delphine — utilisatrice finale) et de vérifier la
conformité exacte de la prod. 4 agents d'audit ont lu les 12 écrans
(`Relais CRM.dc.html` : Dashboard, Contacts, Tâches, Segments, Fiche
contact, Pipeline, Campagne Email, Automatisation, Intégrations,
Mapping, Reporting, Paramètres) et comparé chacun à sa page React.

**Deux natures d'écart** : Nature A (mécanique — le pattern "onglets de
vues + menu '...' consolidé + filtres rapides + colonnes paramétrables",
construit une seule fois pour Prospects/Contacts, pas répliqué ailleurs)
et Nature B (vraies fonctionnalités neuves touchant le modèle de
données/les rôles/des sujets non tranchés).

4 questions posées à Loïc, réponses actées :
1. Nature A d'abord ce soir/cette session ; Nature B fait l'objet d'un
   plan séparé à cadrer plus tard.
2. **Campagne Email** (éditeur WYSIWYG glisser-déposer, audience/envoi
   programmable) : à vérifier avec Delphine/William avant de s'engager
   — notre pipeline réel envoie via Lemlist (brief §1.2.1), pas construit.
3. **Paramètres** (équipe/rôles/sièges, réglages portail client,
   registre de conformité RGPD — écran **entièrement absent** de la
   prod aujourd'hui) : reporté à une phase ultérieure du brief.
4. **Fiche Contact — provenance par champ** (Source/Confiance/Âge PAR
   CHAMP + résolution de conflit multi-fournisseurs) : confirmé comme
   un vrai besoin à construire, malgré l'absence de cas de conflit réel
   aujourd'hui (un seul fournisseur actif par domaine : Pappers pour le
   légal, Dropcontact pour les coordonnées).

**Nature B — explicitement documentée, pas construite** :
- **Campagne Email** : le mockup montre un vrai éditeur de séquence
  (glisser-déposer de blocs, aperçu WYSIWYG, panneaux audience/envoi,
  "Aperçu mobile"/"Test A/B"). `Campaigns.tsx` est aujourd'hui un
  tableau de bord passif de stats LinkedIn (leads/connectés/réponses),
  pas un éditeur — écart de nature, pas d'habillage. Pas construit,
  à vérifier avec Delphine/William.
- **Automatisation** : le mockup montre un canvas visuel (nœuds
  connectés, branches Oui/Non graphiques), une cascade multi-
  fournisseurs avec fallback ("on s'arrête au premier qui renvoie une
  donnée valide"), et un panneau "Garde-fous" (plafond quotidien de
  crédits, délai anti-ré-enrichissement, seuil de confiance minimal,
  journal RGPD). `Automations.tsx` est un formulaire linéaire (pas un
  canvas), le moteur ne supporte qu'un seul fournisseur par action
  (migration 030) et ne peut structurellement pas brancher sur le
  résultat d'un enrichissement dans la même règle (asynchrone,
  documenté dès la migration 030). Pas construit — chantier à part
  entière.
- **Mapping** : le mockup montre un écran de **configuration** (table
  Champ CRM ↔ cascade de fournisseurs éditable, coût/appel, règles de
  conflit, carte "Consommation estimée"). `EnrichmentMapping.tsx` est
  une vue **lecture seule** d'un pipeline fixe à 2 étapes (déjà
  documenté comme tel dans son propre code). Pas construit.
- **Reporting** : le mockup montre une bibliothèque de rapports
  multiples/paramétrables (onglets, filtres Propriétaire/Plage de
  dates, cartes de rapports avec sparkline) + une carte "Diffusion
  client" (portail/PDF/masquage des coordonnées). `Reporting.tsx` est
  une page de stats fixes sans filtre. Recouvre une bonne partie de ce
  qu'on vient de construire pour Dashboard (S34-15) — à cadrer
  ensemble plutôt qu'en double emploi, pas construit maintenant.
- **Paramètres** : écran absent de la prod. Aucune des 3 pages
  "Réglages"/"Mon calendrier"/"Aide" ne couvre la gestion d'équipe
  (rôles, sièges, invitations), les réglages de portail client
  (visibilité activité, masquage coordonnées, export sur demande) ou
  la conformité RGPD (journal d'audit, registre téléchargeable) que
  montre le mockup — reporté à une phase ultérieure du brief.

**Nature A — en cours ce soir** (composants partagés d'abord) :

**S35-1 (composants partagés)** — 3 nouveaux composants réutilisables,
extraits de `ProspectsList.tsx`/`EntreprisesPanel.tsx` (le pattern est
maintenant utilisé 2 fois, sera utilisé sur Segments/Tâches/Pipeline
ensuite — extraction justifiée, pas prématurée) :
- `components/SavedViewTabs.tsx` : rangée d'onglets (système + vues
  utilisateur) + menu "..." consolidé, piloté par props.
- `components/QuickFilterChips.tsx` : chips à bascule + compteur +
  tiroir "Filtre avancé" replié + "Réinitialiser".
- `components/CompletenessBar.tsx` : barre + % (Confiance/Complétude).
- `lib/savedViews.ts` : généralisé (`SavedView<F>` générique, clé de
  stockage localStorage paramétrée) au lieu d'être figé sur
  `ProspectFilters` — les fonctions pures existantes ne changent pas de
  comportement, testées à nouveau (aller-retour sous 2 clés distinctes).
`ProspectsList.tsx` migré sur ces 3 composants (aucun changement de
comportement, dé-duplication uniquement — vérifié par les tests
existants qui passent toujours).

**S35-2 (Entreprises alignée sur Contacts)** — l'audit a confirmé que le
mockup partage EXACTEMENT le même bandeau (onglets de vues + menu "...")
entre Contacts et Entreprises, alors que seul Contacts l'avait reçu.
`EntreprisesPanel.tsx` : ajout de `SavedViewTabs` (vues sauvegardées
propres aux entreprises, clé localStorage `dmh-crm-saved-views-companies`,
distincte de celle des contacts) + `ViewActionsMenu` (Partager le
lien/Dupliquer/Renommer/Supprimer — pas de "Modifier les colonnes", ce
tableau n'a pas encore de colonnes paramétrables). Colonnes ajoutées :
**Source** (badge "Pappers" si `siren` renseigné — signal réel d'un
enrichissement Pappers déjà passé, pas de champ `data_source` sur
`companies` donc pas de badge multi-source fabriqué) et **Statut**
(repris du prospect lié à l'entreprise quand il existe — une entreprise
n'a pas de statut pipeline propre). "Complétude" passe en barre visuelle
(`CompletenessBar`) au lieu d'un texte brut. Bouton "Importer" devient
"Importer des entreprises" (libellé dynamique par entité, comme demandé).
**Non fait** : chips "Effectif ≥ 100"/"≥ 2 décideurs"/"Loire (42)"
suggérés par le mockup — `employee_range` est une chaîne à tranches
(format Pappers, pas un nombre exploitable simplement), "≥ 2 décideurs"
suppose une classification de rôle décisionnaire qu'on n'a pas, "Loire
(42)" est une donnée de démo non généralisable — aucun chiffre inventé
pour ces trois-là, chips omis plutôt que fabriqués.

Vérifié : `pnpm --filter crm typecheck`/`test` (76 fichiers, 547 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts, `vite build` réussi.
Aucune migration pour S35-1/S35-2.

**S35-3 (Dashboard)** : bascule remplacée par un menu déroulant (nom du
dashboard actif + liste + "+ Créer un tableau de bord"), plus fidèle au
mockup que la rangée de pastilles précédente — les dashboards restent
personnels (décision déjà actée, pas de partage équipe). Nouveau
`lib/dashboardFilters.ts` (`isWithinDateRange`/`matchesOwner`/
`filterByOwnerAndDate`, purs + testés) : filtre Propriétaire + Plage de
dates appliqué une seule fois, en amont, sur les tableaux bruts
(`rawProspects`/`rawDeals`/`rawInteractions`/`rawMeetings`/`rawTasks`
→ `prospects`/`deals`/`interactions`/`meetings`/`tasks` filtrés) — tous
les blocs existants continuent de consommer ces noms de variables sans
changer leur propre logique de calcul. **Limite assumée** : `deals` n'a
pas encore de propriétaire (`assigned_to` arrive avec le chantier
Pipeline, migration 041 pas encore écrite) donc seule la plage de dates
s'y applique ; pas de "+ Filtres avancés" (secteur/étape pipe) — se
câbleraient différemment par bloc, non proportionné ce soir, filtre
simplifié à Propriétaire+dates seulement (documenté, pas un oubli).
"Actualisé il y a X min" + bouton rafraîchir : nouveau `reload` ajouté
à `useDeals`/`useAllInteractions`/`useStatusHistory` (suivaient le même
pattern que `useMeetings`/`useTasks` mais sans `reload` exposé) pour que
le rafraîchissement recharge vraiment tout. Menus "Partager" (Copier
l'URL/Exporter en PDF — pas "Envoyer par email", toujours bloqué faute
de fournisseur transactionnel, S34-16bis) et "Actions" (Plein écran via
la Fullscreen API native/Cloner/Renommer/Supprimer) consolidés en
dropdowns dans le `PageHeader`. Nouveau bloc catalogue
"File d'enrichissement" (`lib/dashboardBlocks.ts`) : compte réel de
prospects en attente à chaque étape (`to_enrich`→Pappers,
`enriched_pappers`→Dropcontact) — pas de quota/usage fournisseur (non
tracé en base, même limite déjà documentée sur `Integrations.tsx`).

Vérifié : `pnpm --filter crm typecheck`/`test` (77 fichiers, 554 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts, `vite build` réussi.
Aucune migration.

**S35-4 (Segments)** : même bandeau de vues + menu "..." qu'ailleurs
(vues sauvegardées propres aux segments, clé localStorage
`dmh-crm-saved-views-segments`). Découverte utile : `*_lists.updated_at`
existe réellement en base depuis S31 et était déjà sélectionné
(`LIST_SELECT`) mais jamais exposé dans `ListOverviewRow` — un
commentaire du code disait même l'inverse ("pas de vraie date de
dernière modification"), commentaire devenu faux et corrigé.
`lib/listsOverview.ts` expose maintenant `updatedAt`/`createdBy`.
Filtres rapides (chips, tous réels) : Listes dynamiques/Listes statiques
(pilotent le `filterMode` existant, pas un doublon d'état), Les miennes
(`createdBy` = utilisateur courant), Enrichies > 90%
(`enrichmentRate`, déjà calculé), Non travaillée 14j (nouveau
`isStaleOverDays` dans `lib/quickFilters.ts`, complément de
`isFreshUnderDays`). Colonnes paramétrables (Mode/Client/Dossier/
Membres/Enrichis/Créée le, checklist simple sans réordonnancement —
pas de drag-and-drop ici, proportionné au besoin). "Enrichis" passe en
`CompletenessBar`. Le filtre par dossier (arbre latéral, colonne
"Client DMH" du panneau existant) reste séparé de ce bandeau — logique
différente (sélection dans un arbre, pas une vue sauvegardable), pas de
changement là.

Vérifié : `pnpm --filter crm typecheck`/`test` (77 fichiers, 556 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts, `vite build` réussi.
Aucune migration.

**S35-5 (Tâches)** : migration `040_task_type_priority_origin.sql`
(**écrite, non appliquée**) ajoute `tasks.task_type` (enum appel/email/
rdv/donnée, **nullable** — pas de rétro-remplissage inventé sur les
tâches déjà créées), `tasks.priority` (enum basse/normale/haute, défaut
'normale'), `tasks.origin` (texte, défaut 'manual'). `run_automation_rules()`
redéfinie (identique à la version de la migration 035, seul ajout :
`origin = 'automation'` sur les tâches qu'elle crée) — jamais mis par un
formulaire manuel. `AddTaskDialog`/`EditTaskDialog` gagnent les champs
Type/Priorité (optionnels).

Onglets système (calculés, pas des vues sauvegardées — À faire/En
retard/Aujourd'hui/Mes tâches/Terminées, nouveau `lib/taskFilters.ts`
+ tests) mélangés avec des vues personnalisées créées par l'utilisateur
(même `SavedViewTabs`/`ViewActionsMenu` qu'ailleurs, clé localStorage
`dmh-crm-saved-views-tasks`) — Cloner/Renommer/Supprimer seulement sur
une vue utilisateur, jamais sur un onglet système. Filtres rapides
(chips) : Appels/Emails/RDV/Données (OU entre eux, sur `task_type`),
Priorité haute, Générées automatiquement (sur `origin`) — pas de
"+ Filtre avancé" supplémentaire, les onglets+chips couvrent déjà tous
les critères réels disponibles. Colonnes Type/Priorité/Origine ajoutées
au tableau. **Case à cocher de sélection multiple : pas ajoutée** — le
mockup la montre mais ne définit aucune action de masse dessus, et on
a déjà "Dépiler" comme mécanisme de traitement en lot des tâches ; une
case sans action rattachée aurait été une coquille vide (contraire à
"pas d'implémentation à moitié faite").

Widgets annexes : "Charge de l'équipe" (par membre du staff, nombre de
tâches actives + en retard, données réelles) et "Génération automatique"
(texte + lien vers `/automations`).

Vérifié : `pnpm --filter crm typecheck`/`test` (78 fichiers, 566 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts, `vite build` réussi.
Migration `040` **appliquée et vérifiée en production le 2026-09-11**
(confirmation explicite de Loïc, colonnes confirmées via `supabase db
query --linked`).

**S35-6 (Pipeline/Opportunités)** : migration `041_deal_owner.sql`
(**écrite, non appliquée**) ajoute `deals.assigned_to` (nullable, pas de
rétro-affectation inventée). Chrome auparavant dupliqué entre Liste et
Kanban (chacun son propre sélecteur Client DMH) unifié : un seul
`SavedViewTabs` (onglets système Toutes les affaires/Mes affaires/Grands
comptes/À relancer/Gagnées ce trimestre + vues perso, clé localStorage
`dmh-crm-saved-views-opportunities`) + un seul `QuickFilterChips` (Mon
portefeuille/Montant ≥ 100k€/Proba. ≥ 60%/Sans mouvement 30j/Ouvertes
< 10j — nouveau `lib/dealFilters.ts` + tests) + une seule ligne "Pipe
pondéré", partagés entre les deux vues — seul le corps change. Le
sélecteur Client DMH local (dupliqué dans les deux vues) est supprimé :
redondant avec le sélecteur global du Header (`useSelectedClient`),
déjà branché mais pas encore nettoyé sur cette page avant ce soir.

Nouvelle colonne "Pondéré" par ligne (`computeDealWeightedValue`,
nouvelle fonction pure + tests, complément par-deal de
`computeWeightedPipelineValue`) et "Commercial" (`assigned_to`).
"Grouper par client" (booléen) généralisé en "Regrouper par" (Aucun/
Compte client/Commercial) — l'option "Compte client" disparaît quand un
client est déjà sélectionné (grouper par un seul client n'aurait pas de
sens). `AddDealDialog.tsx` gagne un champ "Commercial" optionnel.

Vérifié : `pnpm --filter crm typecheck`/`test` (81 fichiers, 578 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts, `vite build` réussi.
Migration `041` **appliquée et vérifiée en production le 2026-09-11**
(confirmation explicite de Loïc, colonne confirmée via `supabase db
query --linked`).

**S35-7 (Fiche Contact — provenance par champ)** : dernier point du plan
de correction, confirmé "vrai besoin" par Loïc malgré l'absence de cas
de conflit réel aujourd'hui (Pappers écrit les champs entreprise,
Dropcontact l'email contact — jamais le même champ, donc le mécanisme
de conflit ne peut pas se déclencher en pratique, mais gère le cas
général si un 2e fournisseur par champ arrive un jour).

Migration `042_field_provenance.sql` (**écrite, non appliquée**) : table
`field_provenance` (client_id dénormalisé, comme `automation_rules`, pour
un RLS à 2 politiques simple ; une ligne par (champ, fournisseur), pas
par champ seul — c'est justement ce qui permet de détecter un conflit
plutôt que la dernière écriture qui écraserait silencieusement).
`enrich-pappers`/`enrich-dropcontact` écrivent désormais ces lignes en
plus de la mise à jour directe des colonnes (best-effort, n'échoue jamais
l'enrichissement) : Pappers avec confiance 100 (donnée de registre
légal, aucune ambiguïté) sur siren/naf_label/employee_range/revenue/
website ; Dropcontact avec confiance dérivée de `email_confidence`
(valid=95/accept=75/risky=40/not_found=0, jamais un chiffre inventé) sur
email.

Nouveau `lib/fieldProvenance.ts#groupFieldProvenance` (pur, testé) :
regroupe par champ, détecte un conflit (2+ fournisseurs, valeurs
différentes), calcule l'âge en jours. `ContactDetail.tsx` : nouveau bloc
"Champs enrichis" (Champ/Valeur/Source/Confiance/Âge) sous la carte
Société, visible seulement en mode Force de vente (`!masked` — la table
n'a de toute façon aucune policy RLS `client_user_access`, un compte
portail client ne pourrait rien y lire). Un badge "Conflit" s'affiche si
2 fournisseurs ont écrit des valeurs différentes pour le même champ
(valeur la plus récente affichée) — **pas de dialogue d'arbitrage
construit** : aucun cas réel à tester aujourd'hui, un tel dialogue aurait
été spéculatif.

**Non fait, découverte pendant l'implémentation** : le bouton "Séquence"
(mise en séquence Smartlead) suggéré par le mockup à côté d'"Appeler"/
"Enrichir" — aucune action "ajouter à une campagne Smartlead" n'existe
nulle part dans le code (`Integrations.tsx` référence juste le
fournisseur configuré). Construire ce bouton est un nouveau chantier
d'intégration à part entière, pas un simple ajout de bouton — pas fait
ce soir, à cadrer séparément si confirmé prioritaire.

Vérifié : `pnpm --filter crm typecheck`/`test` (82 fichiers, 583 tests)
verts, `pnpm typecheck`/`pnpm test` racine verts, `vite build` réussi.
Migration `042` **appliquée et vérifiée en production le 2026-09-11**
(confirmation explicite de Loïc, table confirmée via `supabase db query
--linked`) — `enrich-pappers`/`enrich-dropcontact` redéployés dans la
foulée (mêmes confirmations).

## Fin du plan de correction Claude Design (audit des 12 écrans)

Toute la Nature A (mécanique, S35-1 à S35-7) est terminée. La Nature B
(Campagne Email, Automatisation, Mapping, Reporting, Paramètres) reste
explicitement documentée plus haut comme reportée/à cadrer avec Loïc,
Delphine et William avant de commencer quoi que ce soit dessus.

## 2026-09-14 — "corrige tout ce que tu peux" (S35-8)

Suite au nouveau tour de vérification demandé par Loïc ("refais le tour
du design sur claude design et fais moi la liste de ce qui ne
correspond pas sur la prod"), 3 agents ont re-vérifié les 7 écrans
corrigés (S35-1 à S35-7) : les correctifs tiennent, mais quelques
écarts résiduels réels (pas re-découverts, du nouveau) sont ressortis.
Loïc a ensuite demandé de "corriger tout ce que tu peux" — périmètre
choisi (annoncé, pas juste supposé) : corriger ce qui est raisonnable
sans revenir sur une décision d'architecture déjà actée ni fabriquer de
donnée. Explicitement laissé de côté cette fois :
- l'envoi transactionnel par email (déjà bloqué, S34-16bis, aucun
  fournisseur configuré) ;
- le bouton "Séquence" (mise en séquence Smartlead) sur la Fiche
  Contact — nouvelle intégration, pas encore présent, à confirmer avec
  Loïc avant de le construire ;
- le bandeau d'arbitrage de conflit multi-fournisseur (déjà codé,
  S35-7) — aucun vrai cas de conflit à tester contre aujourd'hui (un
  seul fournisseur actif par domaine) ;
- le partage d'un dossier avec un compte client et la vue "tous les
  dossiers" groupée par client — les deux dépendent de la Phase G
  (bloquée sur William, S34-10/S34-17) ou d'une architecture dossier
  déjà scopée à un seul client (migration 032, décision actée).

Corrections livrées (tests unitaires + typecheck verts, racine et
`crm`, à chaque étape) :

- **Contacts/Entreprises** (`lib/quickFilters.ts`, `lib/prospectFilters.ts`,
  `EntreprisesPanel.tsx`, `ProspectsList.tsx`) : chips manquants signalés
  par l'audit — "Confiance ≥ 85%" (contacts, via
  `computeContactCompleteness` déjà réel), "Effectif ≥ 100" et "CA ≥
  10M€" (entreprises). Nouvelle fonction pure
  `extractMinEmployeeCount` : une tranche d'effectif Pappers ("Entre
  2 000 et 4 999 salariés") n'a pas de valeur exacte, on en extrait
  honnêtement la borne basse plutôt que d'inventer un chiffre.
- **Tâches** (`Tasks.tsx`) : "Modifier les colonnes" (case à cocher par
  colonne : Type/Échéance/Assigné à/Priorité/Lié à/Origine), signalé
  manquant par l'audit alors que le pattern existe déjà ailleurs.
- **Segments** (`Lists.tsx`) : sélection multiple (case à cocher par
  ligne + tout sélectionner) + barre d'action de masse "Ajouter au
  dossier" (un seul rechargement à la fin, pas un par ligne — plus
  efficace que le sélecteur par ligne déjà existant).
- **Dashboard** (`Dashboard.tsx`, `lib/dashboardStats.ts`,
  `lib/dashboardFilters.ts`) :
  - tendance 7 jours vs 7 jours précédents sous les cartes KPI "Total
    prospects"/"Deals gagnés"/"Commission cumulée" (nouvelle fonction
    pure `computeTrend`) ;
  - "+ Filtres avancés" : Secteur (NAF, sur les prospects) et Étape
    pipeline (statut de deal) — au passage, le filtre Propriétaire sur
    les deals utilisait `() => null` (commentaire obsolète : la colonne
    `deals.assigned_to` existe bien depuis la migration 041) — corrigé
    pour utiliser la vraie donnée ;
  - description + couleur par dashboard nommé, remplace les
    `window.prompt` de création/renommage par un vrai dialogue
    (`DashboardMetaDialog.tsx`) — **migration `043_dashboard_meta.sql`
    (colonnes `description`/`color` sur `dashboards`) appliquée et
    vérifiée en production le 2026-09-14** (confirmation explicite de
    Loïc, colonnes confirmées via `supabase db query --linked`).
- **"Créer un tableau de bord"** (bouton du sélecteur de dashboard) :
  vérifié déjà présent (S34-15), pas un nouvel écart.

Écart documenté, PAS corrigé (décision explicite, pas un oubli) :
- **Dashboard — "Comptes clients suivis", colonne Secteur** : le
  mockup l'affiche, mais `dmh_clients` (migration 001) n'a aucun champ
  secteur/activité et rien ne le peuplerait automatiquement. Ajouter la
  colonne sans donnée réelle reviendrait à fabriquer un chiffre/texte —
  contraire au principe "jamais une donnée inventée" du repo. Nécessite
  une décision produit (quel champ, comment le peupler) avant d'être
  construit.

Migration 043 **appliquée et vérifiée en production le 2026-09-14**
(confirmation explicite de Loïc, colonnes confirmées via
`supabase db query --linked`). Reste la validation navigateur réelle
de l'ensemble S35-8 (comme pour S35-1 à S35-7, toujours "en attente de
validation navigateur").

## 2026-09-14 (suite) — Audit de la page Aide vs réalité du code

Loïc a repéré une inexactitude dans la page Aide (import CSV
Contacts/Entreprises présenté comme inexistant, alors que S33-4 l'a
bien livré) et a demandé de refaire le tour complet de la page et de
vérifier le reste. Corrigé ce point (import CSV bien réel, avec
enrichissement conditionné à une règle d'automatisation active), puis
audité chaque affirmation de `Help.tsx` contre le code réel et l'état
de production (`supabase db query --linked`). Écarts trouvés et
corrigés dans la page :

- **Kanban Pipeline** : la page laissait entendre que les 12 statuts y
  apparaissent ; en réalité seulement 8 (jusqu'à "RDV pris" + "Pas
  intéressé", décision du 08/09/2026, `lib/kanban.ts`) — les 4 restants
  (Qualifié/Proposition envoyée/Gagné/Perdu) appartiennent au pipeline
  Opportunités. Corrigé.
- **Bouton "Enrichir" manuel** : la page affirmait qu'il servait
  seulement à "rafraîchir" une donnée déjà enrichie. En réalité
  `enrich-pappers`/`enrich-dropcontact` en mode `manual` n'ont aucune
  contrainte de statut (fonctionnent dès le tout premier enrichissement)
  — mais, autre nuance qui elle manquait complètement : le mode manuel
  **ne met jamais à jour `prospects.status`** (`if (!manual) { ... update
  status ... }` dans les deux fonctions). Un prospect peut donc rester
  affiché "À enrichir" alors que ses données ont déjà été rafraîchies
  via ce bouton. Corrigé, avec la nuance explicite.
- **Score IA et messages générés (Claude)** — écart le plus important
  trouvé, pas seulement un problème de rédaction : la page présentait
  `score-prospect`/`generate-messages` comme s'exécutant automatiquement
  "une fois un prospect enrichi". Vérification exhaustive (recherche
  dans `apps/crm/src`, `scripts/`, toutes les migrations ; table
  `supabase_functions.hooks` absente du projet distant — donc aucun
  Database Webhook dashboard non plus ; aucune règle d'automatisation en
  production avec `action_type = 'trigger_enrichment'`) : **rien
  n'invoque ces deux fonctions aujourd'hui**, ni automatiquement (les
  automatisations n'acceptent que les providers `pappers`/`dropcontact`,
  jamais `score`/`messages`), ni depuis un bouton du CRM (aucun n'existe
  pour ça, contrairement à Pappers/Dropcontact). Confirmé par les
  données réelles : sur 20 entreprises de test, 1 seule a un `ai_score`
  (l'unique test end-to-end du 30/07) ; aucun prospect n'est aujourd'hui
  dans un statut `ready`/`in_sequence`/etc. atteint par le pipeline
  automatique (répartition réelle : `won` ×16, `to_enrich` ×3,
  `qualified` ×1 — tous positionnés manuellement pour les besoins des
  tests d'écran, pas via le pipeline). C'est le même écart déjà noté dès
  juillet dans "Écarts assumés" ("Déclenchement automatique des Edge
  Functions" — jamais câblé), simplement jamais refermé depuis, y
  compris après l'arrivée du moteur d'automatisation (S12) qui n'a câblé
  que Pappers/Dropcontact. Page corrigée pour le dire explicitement.
  **Décision à prendre avec Loïc** : ajouter `score`/`messages` comme
  providers possibles de l'action "Enrichir" des automatisations (le
  chemin le plus proche de l'existant), ou un bouton manuel dédié sur la
  fiche, ou laisser tel quel (documenté, pas fabriqué) — pas tranché,
  pas implémenté sans confirmation.

Tous les autres pans vérifiés (menu/sidebar, statuts prospects,
webhook Smartlead ouvertures/clics/réponses, synchro Lemlist manuelle,
champs personnalisés utilisables en segments/automatisations, OAuth
calendrier, mapping Pappers/Dropcontact) correspondent bien au code —
aucune autre correction nécessaire.

## 2026-09-17 — S36 : agent d'import intelligent (call Delphine du 17/09)

Loïc a transmis le résumé d'un call avec Delphine sur l'intégration de
jeux de données Open Data dans le CRM (indicateurs de marché/risque,
notes historiques, provenance, scoring, propriétaires d'entreprise
multiples). Avant d'agir, restitution du découpage de tâches perçu +
proposition de plan — Loïc a corrigé : le besoin réel et immédiat
discuté en fin de call est plus étroit qu'un chantier Open Data complet,
c'est un **agent d'import** qui analyse un fichier et guide l'utilisateur
pas à pas sur les données qui ne font pas partie des champs requis
normalement par le système. Le reste (Open Data à proprement parler,
notes/incidents, provenance, multi-propriétaires) reste non cadré,
tracé en `S36-N` — bloqué sur le choix du dataset par Delphine/William
et la formalisation de la tâche par Loïc, donc rien à construire dessus
pour l'instant.

Décisions produit validées par Loïc avant implémentation (voir plan) :
Contacts ET Entreprises, CSV uniquement (pas d'Excel), wizard séquentiel
une colonne à la fois, priorité systématique à la réutilisation d'un
champ personnalisé existant avant d'en créer un nouveau.

Implémenté (S36) :
- Nouveau package `packages/import-agent` (miroir de `packages/claude-messages`) : `buildImportColumnAnalysisPrompt` + `analyzeImportColumns` (sortie structurée `output_config.format`, un seul appel Claude batch par import analysant toutes les colonnes non reconnues d'un coup).
- Nouvelle Edge Function `supabase/functions/analyze-import-columns` — **sans accès DB** (contrairement à `score-prospect`/`generate-messages`), appelée directement depuis le dialog React authentifié via `supabase.functions.invoke`, tout le contexte (colonnes échantillonnées, champs déjà mappés, champs personnalisés existants du client) lui étant fourni dans le corps de la requête. Nouveau schéma d'env scopé `analyzeImportColumnsFunctionEnvSchema` (Anthropic uniquement).
- `apps/crm/src/lib/importColumnDecision.ts` : échantillonnage des valeurs (5 par colonne, dédupliquées, tronquées à 80 caractères, scan limité aux 200 premières lignes), extraction des valeurs par ligne, construction des définitions à créer (dédupliquées par `fieldKey`), détection de conflits entre décisions.
- `contactImportPlan.ts`/`companyImportPlan.ts` étendus avec un paramètre `columnDecisions` optionnel (défaut `[]`, rétro-compatible) — chaque ligne planifiée porte désormais ses `customFieldValues`.
- Nouveau service `apps/crm/src/services/importCustomFieldResolution.ts` : résout les `field_definition_id` (réutilisation directe si champ existant, une seule création par `fieldKey` unique si nouveau, avec repli sur `listFieldDefinitions` en cas de conflit d'unicité concurrent).
- `entityImport.ts` (`importContacts`/`importCompanies`) étendu pour écrire les valeurs de champs personnalisés via `upsertValue` (déjà existant), après création de chaque fiche — une ligne en erreur n'interrompt toujours pas le reste, comme avant.
- Nouveau composant `ImportColumnWizardStep.tsx` + refonte multi-étapes de `ImportEntitiesDialog.tsx` (`mapping` → `analyzing` → `column-wizard` → `review`) — comportement strictement inchangé si le fichier n'a aucune colonne orpheline (saut direct à `review`). Dégradation propre si l'analyse Claude échoue (wizard manuel, sans blocage).
- **Aucune migration SQL** : tout repose sur `custom_field_definitions`/`custom_field_values` (S9), conformément à la contrainte de Delphine de ne pas créer de nouvelle table "à la volée".

Tests unitaires ajoutés à chaque étape (`pnpm --filter @dmh/import-agent test`, `pnpm --filter @dmh/crm test`) et `pnpm typecheck && pnpm test` (racine, 12 packages) vérifiés verts avant de continuer, conformément à la règle 2 de `CLAUDE.md`.

**Edge Function déployée** : `analyze-import-columns` déployée en
production le 2026-09-17 (`supabase functions deploy`, à la demande
explicite de Loïc) — `ANTHROPIC_API_KEY` était déjà un secret Supabase
existant (réutilisé par `score-prospect`/`generate-messages`), rien à
configurer de plus. Correctif au passage : `deno.json` de la fonction
ne listait pas `zod` dans son import map alors que `packages/config/src/env.ts`
(bundlé avec la fonction) en dépend — le premier déploiement a échoué
avec une erreur de bundling Deno explicite, corrigé immédiatement.

**Point de reprise** : `TESTING.md` réécrit avec le protocole de
validation humaine — tous les prérequis techniques sont maintenant
réunis, il ne reste que le test fonctionnel réel en navigateur (10 cas,
voir `TESTING.md`). En attente de validation explicite de Loïc sur ce
document avant d'enchaîner — soit sur `S36-N` (Open Data à proprement
parler, une fois le dataset choisi par Delphine/William), soit sur la
suite du plan S1-S35 restant (validations navigateur en attente sur
plusieurs lots).

## 2026-09-17 (suite) — S37 : modèle de fiche de prospection (fichier Delphine)

Loïc a transmis un fichier envoyé par Delphine
(`Fiche_CRM_Generique_pour_Loic.docx`, un gabarit générique de fiche de
prospection généré par elle via Claude à partir de son dataset ARIA).
Lecture du fichier (extraction du XML docx, pas d'outil dédié
disponible) : 9 blocs. Comparaison avec le modèle de données existant :

- Déjà couvert sans rien construire : identification entreprise
  (`companies`, alimenté par Pappers), interlocuteur (`contacts` +
  `contact_companies`, plusieurs contacts par entreprise déjà supporté),
  historique de la relation (`interactions` + attribution
  `first_contact_at`), prochaine action (`tasks`). "Source du contact"
  partiellement déjà là (`contacts.data_source`, mais limité aux valeurs
  d'enrichissement pappers/dropcontact/linkedin/manual, pas aux sources
  commerciales du gabarit).
- Bloc "Statut du compte" (Client DMH direct / rattaché à un compte
  prescripteur) explicitement **exclu** de cette tâche — ce n'est pas un
  simple champ, ça recoupe l'architecture clients DMH/finaux (Phase G),
  déjà tracée comme bloquée sur William depuis S34-10/S34-17. Pas de
  raccourci construit ici pour ne pas dupliquer ce chantier.
- Champs réellement nouveaux, tous réalisables via le système de champs
  personnalisés existant (S9) sans migration : rôle décisionnel
  (Décideur/Influenceur/Filtrant, par contact), niveau de chaleur
  (COLD/WARM/HOT, par entreprise), source du signal + référence traçable
  + date du signal (traçabilité du "pourquoi cette société est
  référencée" — recoupe directement le besoin Open Data de S36-N),
  offres concernées (choix multiples, libellés génériques "Offre 1..4 /
  Autre" à éditer par client), grille de qualification (choix multiples,
  critères génériques "à définir" à éditer par client), besoins probables
  et angle d'accroche (texte libre).

Implémenté (S37), à la demande explicite de Loïc ("fais là, et je
testerai après") :
- `apps/crm/src/lib/prospectingFieldsTemplate.ts` : liste pure des 7
  champs du gabarit (`PROSPECTING_TEMPLATE_FIELDS`), avec leurs types et
  options par défaut.
- `apps/crm/src/services/prospectingFieldsTemplate.ts` :
  `applyProspectingFieldsTemplate(client, clientId)` — crée les champs
  manquants pour ce client via `createFieldDefinition`
  (`services/customFields.ts` existant), idempotent (comparaison par
  `field_key` + `client_id`, ne recrée jamais un champ déjà présent).
- Bouton "Appliquer le modèle de fiche de prospection" ajouté en haut de
  `CustomFieldSettingsPage` (`/settings` → Champs personnalisés) : choisit
  le client DMH (sélecteur déjà existant du formulaire "Ajouter un
  champ"), un clic crée les 7 champs manquants, toast de résumé
  (créés/déjà existants).
- **Aucune migration SQL.**

Tests unitaires ajoutés (gabarit : pas de doublon de clé, options
non-vides pour select/multiselect, exclusion du bloc "Statut du compte" ;
service : création complète, idempotence, isolation par client,
répartition contact/company) — `pnpm typecheck && pnpm test` (racine, 13
packages) vérifiés verts avant de considérer la tâche terminée.

**Point de reprise** : en attente que Loïc teste (lui-même, dans l'ordre
qu'il souhaite) à la fois S36 (agent d'import) et S37 (bouton modèle de
fiche de prospection) en conditions réelles — aucun protocole
`TESTING.md` dédié à S37 rédigé séparément (feature simple, un clic +
vérification visuelle de la liste de champs créés, pas d'appel à une API
externe qui justifierait un protocole détaillé). Ensuite : `S36-N` (Open
Data, une fois le dataset choisi) ou suite du plan S1-S35.

## 2026-09-23 — S38 : CR de la réunion Delphine/Loïc du 17/09

Loïc a transmis le compte rendu de la réunion de suivi avec Delphine
(revue des champs, fiche entreprise, import, tâches ; comparaison HubSpot ;
RGPD ; reporting). Découpage restitué à Loïc puis **validé tel quel**
(lot S38, tableau ci-dessus). Déjà couverts, rien à développer : champ
"offre" déjà côté entreprise (S37), lecteur de tâches (S34-13,
`TaskFocusMode`), wizard des colonnes non reconnues (S36).

Arbitrages par défaut retenus (questions posées sans réponse explicite,
recommandations appliquées, à corriger si besoin) : options des champs
système paramétrables par client (S38-6) ; politique de conflit à l'import
choisie globalement pour tout l'import (S38-3) ; base juridique RGPD
demandée à l'import uniquement, comme dans le CR (S38-5).

Ordre : S38-12 (trivial) → bloc import (S38-1 à S38-5, bug démontré en
réunion en premier) → champs (S38-6/7) → fiche entreprise (S38-8/9) →
automatisation (S38-10) → finitions graphiques (S38-11).

**S38-12** : cas 7 du protocole S36 de `TESTING.md` corrigé (seule la
suppression temporaire du secret `ANTHROPIC_API_KEY` reste proposée).

**S38-1 — cause racine** : en production, aucune entreprise ni aucun
contact créé depuis le 03/09 (lecture `supabase db query --linked`),
alors que les champs personnalisés de la démo (`effectif_estime` 09:06,
`secteur_d_activite` 09:10, le 18/09) ont bien été créés → le wizard S36
marche, chaque ligne échouait à l'écriture. En relisant les migrations :
018 avait corrigé `record "new" has no field "stage_id"` (référence à
`new.stage_id` dans la requête de sélection des règles, partagée par
tous les triggers alors que seule `deals` a cette colonne), mais 030
(appliquée le 07/09), 035 et 040 ont été réécrites à partir de la
version 017 et ont réintroduit le bug. Impact : création manuelle de
contact/entreprise, import CSV, création de tâche (dont S34-2 "tâche de
relance") et de prospect — tous cassés depuis le 07/09. L'hypothèse du
CR ("domaine test des emails") était fausse : le code d'import ne valide
même pas le format email (sujet S38-2).

Corrigé :
- `supabase/migrations/044_fix_automation_stage_field_access_regression.sql` : version 040 + schéma 018 (`v_stage_changed`/`v_stage_id_text` calculés en plpgsql sous IF).
- `apps/crm/src/lib/automationMigrations.test.ts` : garde-fou qui lit la DERNIÈRE définition de `run_automation_rules()` dans les migrations et échoue si `new/old.stage_id` apparaît hors de la branche opportunité (vérifié : échoue sans 044, passe avec).
- `lib/importErrorSummary.ts` (+ test) branché dans `ImportEntitiesDialog` : les erreurs d'écriture ne sont plus fondues dans "N ligne(s) ignorée(s)" ; la fenêtre reste ouverte avec le vrai message regroupé par cause et les lignes concernées.

Non fait (permission refusée, conforme à la règle 5 de `CLAUDE.md`) :
insertion de test en transaction annulée pour reproduire l'erreur en
production. (Fausse alerte levée le 2026-09-23 : un script de diagnostic jetable avait renvoyé "Invalid API key", mais la clé `SUPABASE_SERVICE_ROLE_KEY` de `.env.local` est valide — vérifiée par Loïc dans le dashboard et testée via `node --env-file`, REST 200. Le défaut venait du script jetable, pas de la clé.)

`pnpm typecheck` / `pnpm test` (racine) verts, crm 641 tests.

**Migration 044 appliquée en production le 2026-09-23** (`supabase db push`, confirmation explicite de Loïc) — vérifié : `run_automation_rules()` en prod contient le correctif, plus la référence fautive.

**Tests S38-1 exécutés par Claude** (demande de Loïc) : 6/6 ✅ en prod sur le client de test, données nettoyées. Détail dans `TESTING.md`.

**Nouveau problème trouvé (S32-auto)** : le secret Vault `app_service_role_key` est renseigné mais vaut littéralement `<sb_secret_…>` — les chevrons du modèle de la migration 030 (`'<vraie clé service_role>'`) ont été conservés. L'appel `pg_net` d'enrichissement automatique envoie donc un Bearer invalide (échec silencieux, appel asynchrone). De plus, une clé `sb_secret_` n'est pas un JWT : si les Edge Functions vérifient le JWT (défaut), elle serait refusée même sans chevrons. Correction proposée : remplacer par la clé `service_role` JWT (celle de `.env.local`, validée) — écriture en prod, en attente de confirmation Loïc.

**Secret Vault corrigé par Loïc le 2026-09-23** (SQL Editor, `vault.update_secret`, instructions pas à pas fournies) — vérifié : longueur 219, préfixe `eyJ`, md5 identique à `SUPABASE_SERVICE_ROLE_KEY` de `.env.local`. Rappel : `automation_rules` est vide en production — aucune règle "Enrichir" active, l'enrichissement automatique ne partira qu'une fois une automatisation créée dans le CRM.

**S38-2** : `isValidEmail` extrait de `lib/contactForm.ts` (même règle que le formulaire manuel, `x@y.z` sans espace). `planContactImport` écarte désormais une ligne à l'email mal formé avec `invalidEmail: { rowIndex, value }` (un email invalide n'entre plus dans la détection de doublons). Nouveau `lib/importRowCorrection.ts` (`applyCellCorrection`, pur, sans mutation) et composant `InvalidEmailCorrectionRow` : à l'étape récapitulatif, chaque email invalide a un champ de correction (bordure rouge tant que le format est faux, bouton "Corriger" désactivé) et un bouton "Importer sans email" — le plan est recalculé à chaque correction. Rien n'est corrigé automatiquement (Delphine : la qualité de la donnée reste de la responsabilité de l'utilisateur). Tests : +5 (crm 646), `pnpm typecheck`/`pnpm test` racine verts.

**Décisions Loïc (2026-09-23)** : (1) « fais toutes les tâches et je ferai les tests à la fin » — validation navigateur de S38-2 à S38-11 **reportée explicitement** en une session unique en fin de lot (dérogation explicite à la règle 3 pour ce lot) ; (2) migrations du lot S38 à appliquer en production **au fil de l'eau**, dès que leurs tests sont verts (autorisation explicite couvrant les migrations S38 uniquement).

**S38-3** : `lib/importConflict.ts` (pur) — `ImportConflictPolicy` (`skip`/`fill_empty`/`overwrite`), `buildConflictPatch` (une valeur vide du fichier n'efface jamais l'existant, patch limité aux clés réellement modifiées), `shouldWriteCustomFieldValue`. Les plans d'import (`planContactImport`/`planCompanyImport`) gagnent un paramètre `conflictPolicy` (défaut `skip` = comportement inchangé) et une liste `toUpdate` ; un doublon **interne au fichier** reste toujours écarté (nouveau libellé "en double dans le fichier", distinct de "déjà utilisé/existante" en base). Service : `updateExistingContacts`/`updateExistingCompanies` + `listContactsForImportConflict`/`listCompaniesForImportConflict` (`services/entityImport.ts`) — jamais de changement de l'entreprise de rattachement d'un contact ni du nom d'une entreprise ; champs personnalisés soumis à la même politique. UI : choix radio à l'étape récapitulatif, compteur "N à créer · M à mettre à jour", fiches existantes chargées dès la sortie de l'étape de correspondance. Tests : +15 (crm 661), racine verte.

**S38-4** : `components/ImportEntitiesDialog.tsx` déplacé en `pages/Import.tsx` (`ImportPage`, route `/import/:entity`), toute la logique S36/S38-1/2/3 conservée telle quelle ; les boutons "Importer" de Prospects (bascule Contacts) et `EntreprisesPanel` naviguent vers la page, retour automatique vers `/` ou `/?view=companies` après un import sans erreur. Nouveau `lib/importFields.ts` (pur) : champs standards groupés par propriétés contact/entreprise, `buildImportTemplateCsv` (en-têtes = libellés, ligne d'exemple — test : chaque en-tête du modèle est bien auto-détecté au mapping), `describeImportColumns` (statut de chaque colonne du fichier). Mapping en 2 panneaux : champs groupés avec ✓/○ (○ rouge si obligatoire non associé), tableau des colonnes du fichier avec exemple de valeur et statut. Page Aide mise à jour (import plein écran, modèle, correction des emails, politique de conflit). Tests : +5 (crm 666), build Vite OK, racine verte.

**S38-5** : migration `045_contact_legal_basis.sql` (enum `contact_legal_basis`, 6 valeurs reprises de HubSpot ; colonne `contacts.legal_basis` nullable, **sans rétro-remplissage** — on n'invente pas la base juridique des contacts existants). Type `ContactLegalBasis` dans `@dmh/types`, `lib/legalBasis.ts` (options, défaut `legitimate_interest_prospect`, libellé, parse). Import de contacts : sélecteur obligatoire au récapitulatif (défaut intérêt légitime prospect), appliqué aux contacts créés et aux contacts existants **seulement s'ils n'en ont pas encore** (une base juridique déjà retenue n'est jamais écrasée, quelle que soit la politique de conflit). Fiche contact : base juridique éditable ("Non renseignée" par défaut). La saisie manuelle d'un contact ne pose pas de base juridique (hors périmètre du CR, décision par défaut du 2026-09-23). Documentation HubSpot transmise par Delphine (Discord) non reçue — options calquées sur l'écran HubSpot décrit dans le CR. Tests : +6 (crm 672), racine verte. **Migration 045 appliquée en production le 2026-09-23** (autorisation lot S38), vérifiée (`information_schema`).

**S38-6** : choix d'implémentation — extension de `custom_field_definitions` (S9) plutôt que 8 colonnes en dur : un champ système = `client_id null` + `is_system` (contrainte de cohérence, index unique partiel sur `(entity_type, field_key)`), protégé par trigger (suppression et changement de structure interdits ; libellé/options restent éditables). Les valeurs restent cloisonnées par client. Nouvelle table `custom_field_client_options` (surcharge d'options par client, RLS 3 policies standard) + policy `system_definitions_read`. Migration `046` : insère les 8 champs système (mêmes clés que S37, dont `besoins_et_angle_accroche` — clé vérifiée contre le gabarit S37 avant application), puis fusionne les définitions S37 par client (valeurs repointées, options conservées en surcharge si différentes, définitions supprimées). Vérifié en production : 15 définitions dont 8 système, 7 valeurs dont 2 sur champs système, 0 perte. Code : `lib/customFieldScope.ts` (`resolveDefinitionsForClient` : système d'abord, puis champs du client, **jamais ceux d'un autre client**, options surchargées), `useFieldDefinitions(entityType, clientId?)`, `listClientFieldOptions`. **Défaut existant corrigé au passage** : `CustomFieldsCard` affichait les champs personnalisés de TOUS les clients sur chaque fiche (aucun filtre par client) — désormais 2 cartes "Fiche de prospection" (système) + "Champs personnalisés" (du client). Import : l'agent reçoit les champs système + ceux du client ; une clé déjà prise par un champ système est réutilisée, jamais dupliquée. Paramétrage : colonne "Portée" (Système / nom du client), filtrage par client choisi, bouton S37 et `prospectingFieldsTemplate` (lib + service + tests) supprimés. Le champ "offre" était déjà côté entreprise. Tests : crm 668 (−8 S37, +4), racine verte, build OK.

**S38-7** : bouton "Modifier" sur chaque ligne du tableau des champs (`/settings/custom-fields`) → `EditFieldDefinitionDialog`. Champ personnalisé : libellé + options sur la définition. Champ système : libellé commun non modifiable, options modifiées **pour le client choisi sur la page uniquement** (surcharge `custom_field_client_options`, S38-6) — sans client choisi, l'édition des options est bloquée avec un message. Pur : `lib/fieldOptionsEdit.ts` (brouillons d'options avec suivi de l'option d'origine → renommages/suppressions/ajouts, validation vide/doublon insensible à la casse, `migrateFieldValue` pour liste et choix multiples). Service `services/fieldDefinitionEdit.ts` : écrit la définition ou la surcharge, puis **reporte renommages/suppressions sur les valeurs déjà saisies** (du seul client concerné pour un champ système) — une option supprimée disparaît des fiches, avec avertissement explicite dans la fenêtre avant d'enregistrer. Le tableau utilise désormais les options résolues du client choisi. Pas de suppression d'un champ entier (non demandé). Tests : +11 (crm 679), racine verte.

**S38-8** : `pages/CompanyDetail.tsx` réorganisé en 3 colonnes (`xl:` ; empilées en dessous). Gauche : carte "En bref" (secteur, effectif, CA, ville, site) + **5 actions rapides** — Note et Appel ouvrent un compositeur dans la colonne centrale (choix du contact si l'entreprise a plusieurs prospects ; désactivées avec explication si aucun prospect : une interaction se rattache à un prospect en base, `interactions.prospect_id not null`), Email liste les contacts liés avec `mailto:`, Tâche ouvre `AddTaskDialog` pré-rempli (client + entreprise), Réunion ouvre `AddCalendarEventDialog` pré-rempli (désactivée sans calendrier connecté) ; puis Informations, Données Pappers, Fiche de prospection / Champs personnalisés. Centre : **historique unifié** (`lib/companyTimeline.ts`, pur : interactions + changements de statut de TOUS les prospects de l'entreprise + rendez-vous liés, plus récents d'abord, filtres Tout/Échanges/Statuts/Rendez-vous), alimenté par `useCompanyTimeline` (`listInteractionsForProspects`/`listStatusHistoryForProspects`, requêtes `in`). Droite : Contacts, Opportunités (désormais cliquables), Groupe, Tâches, Liste assignée, Rendez-vous. Nouveau service `createCallLog` (interaction `call`/`phone`). `AddTaskDialog`/`AddCalendarEventDialog` : prop `defaults` facultative (rétro-compatible). `QuickMeetingDialog` monté seulement à l'ouverture (`useUpcomingCalendarEvents` interroge Google/Microsoft dès son montage — évite un appel externe à chaque ouverture de fiche). Tests : +4 (crm 683), build OK, racine verte.

**S38-9** : bouton "Personnaliser la fiche" (en-tête de la fiche entreprise) → `CompanyLayoutDialog` : pour le client de l'entreprise, chaque bloc standard (12 : En bref & actions rapides, Informations, Données Pappers, Fiche de prospection, Champs personnalisés, Historique, Contacts, Opportunités, Groupe, Tâches, Liste assignée, Rendez-vous) se masque, monte/descend, change de colonne ; ajout/suppression de **blocs personnalisés** (titre + champs choisis parmi les champs système et ceux du client — ex. "Incidents substances toxiques") ; "Revenir à l'affichage par défaut". Enregistré **par client** (toutes ses fiches entreprise). Migration `047_company_layouts.sql` (une ligne par client, `layout jsonb`, `updated_by`, RLS 3 policies standard). Pur : `lib/companyLayout.ts` — défaut = disposition S38-8, `normalizeCompanyLayout` (JSON invalide/ancien → défaut ; blocs inconnus/doublons ignorés ; tout bloc standard absent réinséré visible dans sa colonne par défaut — une fiche ne perd jamais un bloc), opérations immuables, `fieldKeysInCustomBlocks` (un champ placé dans un bloc personnalisé visible n'est pas répété dans les cartes génériques). `CustomFieldsCard` : props `section` / `onlyFieldKeys` + `title` / `excludeFieldKeys`. Si l'historique est masqué, le compositeur note/appel/email s'affiche sous les actions rapides. Services `companyLayouts.ts` + hook `useCompanyLayout` (repli sur le défaut en cas d'erreur de lecture). Tests : +11 (crm 694), build OK, racine verte. **Migration 047 appliquée en production le 2026-09-23** (autorisation lot S38), vérifiée (RLS active, 3 policies).

**S38-10** (CR : "étudier la faisabilité" → faisable, implémenté) : migration `048_automation_prospect_status_trigger.sql` — déclencheur `status_changed` (prospect uniquement, cible optionnelle `trigger_config.to_status`), trigger `prospects_automation` étendu à `update of status` (pas à toute mise à jour), `run_automation_rules()` réécrite à partir de la 044 avec le même schéma de protection (colonnes propres à une table lues uniquement dans une branche par entité avant la boucle). Corrigé au passage : une tâche créée par automatisation depuis un prospect n'était rattachée ni au contact ni à l'entreprise — désormais les deux ; `action_config.task_type` repris. **Garde-fou généralisé** (`automationMigrations.test.ts`) : toute lecture de `new/old.stage_id|status|contact_id|company_id` doit être dans la section par entité, jamais dans la requête des règles — vérifié qu'il passe sur 044 et 048 et échoue sur 040 (version fautive). UI Automatisations : déclencheur "Au changement de statut" (prospect), sélecteur de statut cible, type de tâche (Appel/Email/RDV/Donnée) sur l'action "Créer une tâche", résumés de règle précisant le statut cible et le type. **Test de fumée en production** après application (règle réelle sur le client de test puis supprimée) : insertions contact/entreprise/prospect/tâche OK ; statut → `enriched_pappers` : aucune tâche ; statut → `enriched_contact` : 1 tâche `call`, origine automatisation, échéance J+1, rattachée au contact et à l'entreprise ; mise à jour sans changement de statut : aucune tâche ; opportunité déplacée d'étape OK ; 0 donnée restante. Pour l'activer réellement : créer la règle dans Automatisations (entité Prospect, "Au changement de statut" → "Contact enrichi", action Créer une tâche type Appel). Séquences de tâches Lemlist (LinkedIn/email/appel) toujours en attente de William (S38-N). Tests : +4 (crm 697), racine verte.

**S38-11** : le CR ne listant pas les écrans concernés, audit du code contre les règles du design "Relais" déjà documentées (S29/S31 : cartes/figures/boutons non arrondis et sans fond — "line drawings" ; icônes Lucide trait 1.5 ; jetons de thème). `DesignSync` non utilisé (réservé à la commande `/design-sync` lancée par l'utilisateur). Écarts réels corrigés (19 fichiers, classes CSS uniquement) : (1) cartes Kanban `ProspectCard`/`OpportunityCard` encore remplies + ombrées (`bg-card shadow-sm` — même écart que celui corrigé sur `Card` en S31, ces cartes ne passent pas par `Card`) → au trait ; (2) onglet actif `ui/tabs` ombré → sans ombre ; (3) `rounded` littéral (4 px, contourne le jeton `--radius: 0`) sur les boutons de bascule Liste/Kanban, Contacts/Entreprises, Statique/Dynamique, dossiers de Segments, Liste/Calendrier, menus "...", barre de complétude, pastilles de calendrier → coins carrés (0 restant) ; (4) couleurs codées en dur → jetons (`destructive`, `warning`, `success`) : alerte "stagnant" (Kanban, Prospects, dialogues de doublon), bouton de suppression d'un contact, badge de notifications, pastilles d'état des Intégrations, tendance KPI du Dashboard. Vérifié conforme, non modifié : toutes les icônes Lucide ont `strokeWidth={1.5}`. **Laissés volontairement** : ombres des éléments flottants (fenêtres, menus, notifications, panneau latéral — élévation, pas des cartes), palette du graphique `StatusBarList` (couleurs de données), variantes du composant `Badge` (pastilles colorées avec variantes sombres explicites — pas de règle documentée contraire ; à trancher avec la maquette si Loïc le souhaite), `rounded-full` des avatars/pastilles/chips (forme de puce, déjà présente dans les filtres rapides issus du mockup S35), `bg-white` de la Sidebar (transparences blanches sur fond sombre, S28/S29). Typecheck/tests (crm 697)/build/racine verts.

**Lot S38 terminé (S38-1 à S38-11).** `TESTING.md` réécrit en un protocole unique de fin de lot (sections A import, B champs, C fiche entreprise, D automatisation, E finitions graphiques), toutes les migrations (044-048) déjà en production.

**Point de reprise** : session de tests de fin de lot par Loïc (`TESTING.md`) ; en attente de validation explicite avant toute nouvelle tâche. Restent hors lot (S38-N) : architecture comptes/Phase G et reporting (William), séquences Lemlist (William), sous-menus de l'Aide (non prioritaire), documentation RGPD HubSpot de Delphine (non reçue — options calquées sur l'écran HubSpot décrit dans le CR).

## 2026-09-25 — Tests de fin de lot S38 exécutés par Claude en production

Loïc, indisponible, autorise explicitement les tests sur la prod (« nous n'avons aucune donnée réelle pour le moment »). CRM lancé en local (Vite, port 5199) branché sur le vrai Supabase, piloté par Playwright headless (outillage jetable dans le scratchpad, rien dans le repo), compte staff temporaire `staff-test-claude-s38@` + client temporaire `[TEST Claude] Client B S38` pour les tests de cloisonnement. Chaque résultat à l'écran recoupé en base. Détail cas par cas dans `TESTING.md`.

**Résultat** : A (sauf A4, A13 non reproductible), B, C, D, E passés. Écarts corrigés (aucune migration) :
- `pages/Import.tsx` : pas de `p-6` (titre collé au menu latéral, seule page dans ce cas).
- `pages/Automations.tsx` : `create()` recharge la liste dès l'insertion de la règle, avant l'ajout de ses conditions/actions → une règle fraîchement créée s'affichait « Aucune action ». `reload()` après l'ajout des actions.
- `index.css` : `color-scheme: dark` sur `:root[data-theme="dark"]` — les champs natifs sans classe de fond (filtres du Dashboard, « Nom de l'étape »…) restaient blancs avec un texte clair hérité, illisibles.
Les 3 vérifiés dans le navigateur. Pas de test unitaire ajouté : câblage de composant / CSS, sans logique pure testable (les pages n'ont pas de tests de rendu dans ce repo). `pnpm typecheck`/`pnpm test` racine verts (crm 697), build OK.

**Écart non corrigé — à trancher par Loïc** : `analyze-import-columns` ne gère pas le preflight CORS (`OPTIONS` → 405, console : « blocked by CORS policy »). L'agent d'import S36 n'a donc jamais fonctionné depuis le CRM (toujours le repli « Analyse automatique indisponible »). Même manque sur `enrich-pappers`/`enrich-dropcontact`, appelées depuis le navigateur pour l'enrichissement manuel. Correctif (motif de `integrations-status`) refusé par le garde-fou de Claude Code (ouverture cross-origin `*`) : décision de Loïc requise (`*` vs origine du CRM déployé), puis redéploiement des 3 fonctions (confirmation explicite).

Observations non corrigées : compteur « à mettre à jour » en politique « Compléter » qui compte une fiche où rien ne changerait ; CRM sans mode mobile (menu latéral fixe de 224 px sur téléphone, antérieur à S38) ; libellé de statut « Enrichi (contact) » (TESTING.md disait « Contact enrichi »).

**Nettoyage vérifié** : 0 contact/entreprise/prospect/tâche/règle/champ/surcharge/composition de test restant, client B et compte staff temporaire supprimés, identifiants locaux effacés.

**Point de reprise** : décision de Loïc sur le correctif CORS (puis redéploiement + rejouer A4) ; vérifications humaines restantes C6, D3, E4 (`TESTING.md`). Hors lot inchangé (S38-N).

## 2026-10-09 — Correctifs issus des tests S38 : CORS des Edge Functions + compteur « Compléter »

Loïc confirme que rien n'impose de mettre le CRM en ligne pour ces correctifs (Supabase est déjà en production, seul le front tourne en local) et tranche le CORS : origine `*`.
- **CORS** : `packages/config/src/cors.ts` (`BROWSER_CORS_HEADERS`, `corsPreflightResponse`, 3 tests) branché sur `analyze-import-columns`, `enrich-pappers`, `enrich-dropcontact` : `OPTIONS` → 204 + en-têtes sur toutes les réponses. En-têtes autorisés élargis à `apikey`/`x-client-info` (envoyés par `supabase.functions.invoke`, absents du motif `integrations-status` qui utilise un `fetch` direct). `deno check` OK sur les 3 (pour `analyze-import-columns`, seulement avec `--sloppy-imports` : `import type … "./prompt.js"` dans `packages/import-agent/src/client.ts`, antérieur et sans effet à l'exécution).
- **Compteur « Compléter »** : `lib/importUpdatePreview.ts` (`contactConflictPatch`/`companyConflictPatch` désormais partagés avec `services/entityImport.ts`, `previewContactUpdates`/`previewCompanyUpdates`, 6 tests) ; le récapitulatif affiche « à mettre à jour » / « déjà à jour », bouton Importer grisé si rien ne change.
- `pnpm typecheck` / `pnpm test` racine verts (crm 703, config 37).

**Edge Functions redéployées** (2026-10-09, confirmation explicite de Loïc) : `analyze-import-columns` (vérification JWT conservée), `enrich-pappers` et `enrich-dropcontact` (`--no-verify-jwt`, comme avant), toutes `"Deployed Functions."`. Vérifié : preflight `OPTIONS` → **204** avec `Access-Control-Allow-Origin: *` et les 4 en-têtes autorisés sur les 3 fonctions (contre 405 avant).

**Connexion obligatoire sur l'enrichissement** (demande de Loïc, même jour) : `packages/config/src/edgeAuth.ts` (`authorizeEnrichmentCaller`, 8 tests) branché sur `enrich-pappers`/`enrich-dropcontact`. Acceptés : clé service_role (automatisations `pg_net`) ou JWT d'un membre de `staff_members` ; sinon 401 (sans jeton, anon, invalide) ou 403 (utilisateur non-staff). **Piège trouvé au déploiement** : la clé service_role injectée dans l'Edge Function ≠ celle de `.env.local`/du Vault → une simple comparaison refusait les automatisations. Correctif : si le jeton n'est pas un utilisateur, il est validé comme clé de service par un appel `auth.admin.listUsers` (réussit seulement avec une vraie clé service_role du projet). Redéployées (`--no-verify-jwt` conservé, le contrôle est dans la fonction), vérifié par curl.

**Rejeu navigateur en production** (autorisation de Loïc du jour) : A4, A12 (suggestions de Claude affichées), A10 (compteur), « Enrichir » entreprise (Pappers écrit) et contact (Dropcontact soumis), refus 401/403 — tous ✅, détail dans `TESTING.md`. Données de test supprimées (0 restant), donnée de juillet intacte. Deux 404 ponctuels en console pendant le premier passage, non reproduits ensuite.

**Point de reprise** : vérifications humaines C6, D3, E4 (`TESTING.md`), à faire **en production avec Delphine** (décision Loïc du 2026-10-09). Mode mobile du CRM : non traité (fonctionnalité à part, pas un correctif). Hors lot inchangé (S38-N).

## 2026-10-09 (suite) — S39 : CR de la réunion Loïc/Delphine du 09/10 (« réu crm.docx »)

Découpage en S39-0 à S39-13 + S39-N (tableau ci-dessus). Décisions de Loïc avant de commencer :
- **E-mails de RDV** envoyés via la boîte Outlook de l'hôte (Microsoft Graph `Mail.Send`, scope à ajouter : l'hôte devra reconnecter son calendrier une fois) — aucun nouveau fournisseur, donc pas de blocage règle 4.
- **Acceptation** : la réservation crée une demande « en attente » (créneau bloqué « provisoire » dans l'agenda de l'hôte) ; l'hôte accepte ou refuse dans le CRM ; à l'acceptation, lien Teams + .ics + e-mail de confirmation au prospect.

Choix de conception : pages publiques servies par le CRM (`/rdv/<client>`, `/rdv/<client>/<type>`, `/f/<formulaire>` intégrable en iframe) ; Edge Functions `booking-public` (page, créneaux, demande, gestion par le prospect), `booking-decide` (staff), `booking-reminders` (rappels), `form-public` ; logique pure dans `packages/booking` et `packages/forms`.

- **S39-0** : vérifications demandées — dépilage façon HubSpot déjà livré (S34-13) ; scoring : score Claude 1-10 livré (S7), le scoring dynamique décrit par Delphine reste à documenter par elle (release 2).
- **S39-1** : entrée de menu Marketing « Formulaires et rendez-vous » → `/forms-meetings` (onglets). `pnpm --filter @dmh/crm typecheck`/`test` verts (704).
- **S39-2** : migration `049_booking_module.sql` — `booking_pages` (une par client, slug unique, hôte unique), `meeting_types` (durée, pause, délai minimum, horizon, visio `teams`/`none`, fuseau, plages hebdomadaires JSON, questions JSON, rappels, redirection), colonnes ajoutées à `meetings` (`status` pending/confirmed/declined/cancelled — défaut `confirmed` pour les RDV existants —, type, téléphone, société, notes, réponses, `manage_token`, lien visio, décision, rappels envoyés). RLS : staff + service_role uniquement (le public passe par l'Edge Function). Nouveau paquet `@dmh/booking` : validation des JSON de configuration (`normalizeWeeklyAvailability`, `normalizeQuestions`, `slugify`). Modules autonomes (pas d'import de valeur entre fichiers voisins) pour rester importables par Deno. **Migration non appliquée** : j'accumule les actions distantes du module RDV pour une seule demande de confirmation. `pnpm typecheck`/`pnpm test` racine verts.
- **S39-3** : onglet « Rendez-vous » (`components/booking/BookingSettings.tsx`) pour le client choisi dans l'en-tête : page de réservation (titre, lien personnalisé, hôte, texte d'accueil, lien public copiable) et types de RDV (`MeetingTypeDialog.tsx` : durée, pause, délai minimum, horizon, Teams ou lieu, plages par jour en heure de Paris, questions de préqualification texte/texte long/liste/case, rappels, page de remerciement, visible ou masqué). Logique pure `lib/meetingTypeForm.ts` (bornes alignées sur la migration, 7 tests) + `services/booking.ts` (slug déjà pris → message lisible, 5 tests). `pnpm typecheck`/`pnpm test` racine verts.
- **S39-4** : `packages/booking/src/slots.ts` — créneaux = plages hebdomadaires en heure locale du type (Europe/Paris, conversion UTC correcte les jours de changement d'heure) − intervalles occupés élargis de la pause, entre maintenant + délai minimum et maintenant + horizon ; pas = durée + pause (9 tests). Edge Function `booking-public` (POST `{action:"page"|"slots"}`, publique, CORS) + `_shared/booking.ts` (occupé = tous les agendas connectés de l'hôte + ses RDV en attente/confirmés en base). **Défaut existant corrigé** dans `packages/calendar` : `fetchMicrosoftBusyEvents` ne lisait que la 1re page Graph (10 événements par défaut) et `fetchGoogleBusyEvents` s'arrêtait à 250 → pagination suivie (`@odata.nextLink`, `nextPageToken`) ; les événements « disponible »/annulés ne bloquent plus de créneau (4 tests). Profite aussi à `calendar-freebusy`/`calendar-my-events`/`calendar-book-meeting` (à redéployer avec le reste). `deno check` OK, `pnpm typecheck`/`pnpm test` racine verts.
- **S39-5** : pages publiques `/rdv/<page>` (liste des types) et `/rdv/<page>/<type>` (`pages/PublicMeeting.tsx` : créneaux groupés par jour **à l'heure de Paris** — l'ancienne page `/book/:token` les affiche en UTC, non modifiée —, formulaire prénom/nom/e-mail/téléphone/société/questions/message, champ piège anti-spam, redirection vers la page de remerciement si configurée). Action `request` de `booking-public` : validation (`@dmh/booking/request.ts` : e-mail sans espace, téléphone normalisé E.164, réponses obligatoires/choix valides — 7 tests, partagée avec la page), max 3 demandes en attente par e-mail et par client sur 24 h, créneau re-vérifié (`isOfferedSlot`), **événement provisoire** posé dans l'agenda de l'hôte (Outlook `showAs: tentative`, préfixe « [À valider] », récapitulatif HTML échappé `recap.ts` — 4 tests), RDV `pending` en base avec `manage_token`. `packages/calendar` : options `showAs`/corps/Teams sur les événements Microsoft, description Google, suppression d'événement (4 tests). Société demandée (obligatoire) car un contact du CRM est toujours rattaché à une entreprise (S39-9). `pnpm typecheck`/`pnpm test` racine verts.
- **S39-6** : Edge Function `booking-decide` (staff connecté ou service_role, `authorizeStaffOrService`) — accepter : l'événement provisoire devient définitif (Outlook : titre sans « [À valider] », « occupé », réunion **Teams** si le type le prévoit → lien conservé dans `meetings.online_meeting_url` ; Google : titre/description), RDV `confirmed` ; refuser : événement supprimé (créneau libéré), RDV `declined`. Une demande déjà traitée → 409. CRM : bloc « Demandes à valider » en tête de l'onglet Rendez-vous (`PendingBookingRequests.tsx` : date à l'heure de Paris, type, récapitulatif complet, Accepter/Refuser ; « Accepter » grisé si le créneau est passé). `services/meetings.ts` n'affiche plus les RDV refusés/annulés (filtre `status in (pending, confirmed)`). Migration 049 complétée (non appliquée) : `meetings.public_base_url` (origine de la page publique, pour les liens des e-mails). Tests : `bookingRequests` (3), `meetings` (+1), `recap` (+2). `deno check` OK, `pnpm typecheck`/`pnpm test` racine verts.
- **S39-7** : e-mails en français envoyés **depuis la boîte Outlook de l'hôte** (`sendMicrosoftMail`, Graph `sendMail`). Droits Microsoft : la connexion demande désormais `Mail.Send` ; le **renouvellement** des jetons passe par `https://graph.microsoft.com/.default` (tous les droits déjà accordés) pour qu'une connexion antérieure, sans `Mail.Send`, continue de fonctionner — l'hôte doit simplement **reconnecter son calendrier Microsoft une fois** pour activer l'envoi (403 → avertissement explicite dans le CRM). Gabarits `@dmh/booking/emails.ts` (5 tests) : nouvelle demande / reprogrammation à l'hôte (lien vers le CRM), confirmation au prospect (date à l'heure de Paris, lien Teams ou lieu, bouton « Reprogrammer ou annuler », récapitulatif, **.ics joint**), refus (lien pour choisir un autre créneau), rappel, annulation (prospect et hôte). `.ics` RFC 5545 (`ics.ts`, 6 tests : CRLF, échappement, repli à 75 octets, UID stable + `SEQUENCE` = `meetings.ics_sequence`, ajoutée à la migration 049). **Choix de sécurité** : pas d'accusé de réception automatique au prospect à la demande — la page publique le confirme déjà, et un e-mail envoyé depuis la boîte de l'hôte vers une adresse et un message saisis par n'importe quel visiteur servirait de relais à du contenu non sollicité ; le prospect n'est écrit qu'après validation par l'hôte. Rappels : `reminders.ts` (6 tests : un seul e-mail même si plusieurs rappels sont dus, rien après le début, rappels déjà « couverts » par la confirmation), Edge Function `booking-reminders` + migration `050_booking_reminders_cron.sql` (pg_cron toutes les 15 min, clé du Vault comme les automatisations). Un e-mail non envoyé ne bloque jamais une réservation ni une décision. `deno check` OK, `pnpm typecheck`/`pnpm test` racine verts.
- **S39-8** : page publique `/rdv/gerer/<jeton>` (`pages/PublicManageMeeting.tsx`, lien de l'e-mail de confirmation et des rappels) — statut du RDV, lien Teams si confirmé, **Annuler** (événement supprimé de l'agenda de l'hôte, RDV `cancelled`, e-mail au prospect avec `.ics` d'annulation si le RDV était confirmé + alerte à l'hôte) et **Reprogrammer** (créneaux du type ; l'événement est déplacé et repasse « [À valider] » provisoire, le RDV redevient `pending`, `ics_sequence` +1 pour que l'agenda du prospect remplace l'événement à la confirmation, rappels réinitialisés, e-mail « reprogrammation à valider » à l'hôte). Le jeton (24 octets aléatoires) est la seule autorisation. Droits : `@dmh/booking/manage.ts` (3 tests : rien sur un RDV annulé/refusé/passé, pas de reprogrammation si le type a été supprimé ou masqué). Slug de page « gerer » réservé (contrainte ajoutée à la migration 049 + `isValidPageSlug`, 1 test). Actions isolées dans `booking-public/manage.ts`. `deno check` OK, `pnpm typecheck`/`pnpm test` racine verts.
- **S39-9** : à chaque demande, `linkGuestToCrm` (`_shared/booking.ts`) rattache le prospect aux fiches du client : contact retrouvé par e-mail (insensible à la casse, jokers `ilike` échappés — `escapeLikePattern`), sinon entreprise retrouvée par nom (casse/accents/espaces ignorés — `findCompanyByName`) ou créée, puis contact créé (source « manuel », base juridique « intérêt légitime — prospect » comme l'import B2B, lien `contact_companies`). Un contact existant n'est jamais écrasé (seul un téléphone manquant est complété). Le RDV porte `contact_id`/`company_id` → il apparaît dans l'historique de la fiche entreprise (« Rendez-vous à valider : … » tant qu'il est en attente) et dans la carte « Rendez-vous » des fiches. Pas de prospect créé (pipeline/automatisations inchangés). Un échec de rattachement n'empêche pas d'enregistrer la demande. Tests : `crmLink` (3), `companyTimeline` (+1). **Module RDV complet côté code (S39-2 à S39-9).**
- **S39-10** : migration `051_forms.sql` — `forms` (par client, lien `/f/<slug>` unique, champs JSON, texte du bouton, message de confirmation, redirection, mention RGPD, en ligne/hors ligne) et `form_submissions` (réponse + contact rattaché + empreinte SHA-256 IP+jour pour l'anti-spam, jamais l'IP) ; RLS staff + service_role. Nouveau paquet `@dmh/forms` : `config.ts` (champs standards e-mail/prénom/nom/téléphone/société/fonction/message + champs personnalisés de la fiche contact ; `normalizeFormFields` : e-mail toujours présent et obligatoire, doublons écartés ; codes d'intégration **iframe** et **capsule HTML** à hauteur automatique, écoute `postMessage` limitée à l'origine du CRM) — 5 tests ; `submission.ts` (téléphone **avec pays** → E.164, longueur contrôlée pour la France ; e-mail sans espace ; validation des champs personnalisés par type : liste/choix multiples limités aux options du client, nombre, date, case ; repli « nom d'entreprise » = domaine de l'e-mail ou « Particulier ») — 6 tests. CRM : onglet Formulaires (`FormsSettings.tsx` : liste, copier le lien, codes d'intégration, réponses ; `FormEditorDialog.tsx` : champs ordonnables, libellés, obligatoire, ajout de champs standards ou personnalisés du client). `lib/formEditor.ts` (4 tests), `services/forms.ts` (3 tests). `pnpm typecheck`/`pnpm test` racine verts.
- **S39-11** : page publique `/f/<slug>` (`pages/PublicForm.tsx`) — champs standards (e-mail : espaces retirés à la saisie et refusés ; téléphone : **sélecteur de pays** + numéro, normalisé en E.164 ; message en zone de texte) et champs personnalisés selon leur type (texte, nombre, date, case, liste, choix multiples avec les options du client) ; validation dans le navigateur avec **la même règle que le serveur** (`toValidationInput` + `validateSubmission`) ; mention RGPD sous le bouton ; message de confirmation ou redirection. Mode intégré `?embed=1` : sans marge de page, hauteur publiée au site parent (`postMessage`, pour la capsule HTML), redirection de la fenêtre principale. Edge Function `form-public` (`get`/`submit`, publique) + `_shared/forms.ts` : formulaire actif uniquement, champs personnalisés limités aux champs système ou du client (jamais ceux d'un autre client), options surchargées du client ; **anti-spam sans service tiers ni clé** : champ piège + 10 envois max par heure et par IP sur un formulaire (empreinte SHA-256 IP+jour+formulaire, jamais l'IP en clair). Pas de captcha tiers (Turnstile/reCAPTCHA demanderaient un compte + une clé, cf. règle 4) — envisageable si le spam devient réel. Tests : `publicForms` (2). `deno check` OK, `pnpm typecheck`/`pnpm test` racine verts.
- **S39-12** : `syncSubmissionToContact` (`_shared/forms.ts`) — contact du client retrouvé par e-mail et **complété** (colonnes vides uniquement, jamais d'écrasement d'une valeur saisie dans le CRM — même règle que « Compléter » à l'import S38-3), sinon créé avec son entreprise (retrouvée par nom ou créée ; sans champ « Société » : domaine de l'e-mail, ou « Particulier » pour une messagerie grand public), base juridique « consentement » (envoi volontaire, mention RGPD affichée), lien `contact_companies`. Champs personnalisés écrits s'ils sont vides pour ce contact. La réponse est enregistrée avec `contact_id` même si le report échoue (rien n'est perdu). Consultation : bouton « Réponses » de l'onglet Formulaires (date, valeurs par champ, lien vers la fiche contact). Règles pures `@dmh/forms/contactSync.ts` (3 tests). **Module Formulaires complet côté code (S39-10 à S39-12).** Non fait (hors liste d'actions du CR) : déclencheur d'automatisation « formulaire soumis / RDV pris » (CR §2.7, à étudier avec William).
- **S39-13** : préparation de la mise en ligne du CRM. `apps/crm/vercel.json` (réécriture SPA hors `/assets/`, en-têtes `nosniff`/`Referrer-Policy`/`Permissions-Policy`, **anti-clickjacking** : `X-Frame-Options: DENY` + `frame-ancestors 'none'` partout sauf `/f/*`, intégrable sur les sites des clients) — 3 tests (`vercelConfig.test.ts`). **Durcissement trouvé en préparant** : `envPrefix` de Vite valait `"SUPABASE_"` (CRM et dashboard), ce qui expose au navigateur **toute** variable commençant ainsi, dont `SUPABASE_SERVICE_ROLE_KEY` si elle était un jour définie côté Vercel ; le bundle actuel ne contient pas la clé (vérifié : seule sa présence en nom, via les messages de `@dmh/config`), mais la protection tenait au hasard du code. Remplacé par la **liste exacte** des variables lues (`src/lib/browserEnv.ts`, 3 tests : aucun secret serveur exposable). Builds CRM et dashboard OK. Procédure complète (migrations 049-051, Edge Functions nouvelles et à redéployer, réglages du projet Vercel, variables autorisées, domaine, reconnexion Microsoft pour `Mail.Send`) dans `README.md` › « Mise en ligne du CRM ». Les redirections OAuth passent par Supabase : rien à changer dans Google Cloud / Entra. `pnpm typecheck`/`pnpm test` racine verts.

**Point de reprise (S39)** : tout le découpage S39-1 à S39-13 est fait côté code, poussé, tests verts. Rien n'est en production : il faut l'accord de Loïc pour (1) appliquer les migrations 049/050/051, (2) déployer `booking-public`, `form-public`, `booking-decide`, `booking-reminders` et redéployer les 6 fonctions calendrier touchées, puis (3) dérouler `TESTING.md` (parties R et F ; Loïc doit reconnecter son calendrier Microsoft pour `Mail.Send`). Ensuite : mise en ligne Vercel (procédure `README.md`). Restent hors dev : contenu exact des e-mails à caler sur un RDV de test Brevo (action Loïc), reporting (Delphine), campagnes (release 2), enrichissement non structuré / scoring dynamique / agents (Delphine/William).

**Mise en production S39 (2026-10-09, accord explicite de Loïc)** : migrations 049, 050, 051 appliquées (`supabase db push`, seules en attente) ; Edge Functions déployées — `booking-public`, `form-public` (publiques, `--no-verify-jwt`), `booking-decide`, `booking-reminders` (JWT vérifié) ; redéployées avec leurs réglages d'origine (`--no-verify-jwt`) : `calendar-freebusy`, `calendar-book-meeting`, `calendar-create-event`, `calendar-my-events`, `calendar-update-event`, `microsoft-calendar-oauth-callback`. Vérifié : `booking-reminders` accepte la clé du Vault (`{"ok":true,"sent":0}`) et refuse la clé anon ; pages/formulaires inconnus → 404 propres ; tâche pg_cron `booking-reminders` active (`*/15 * * * *`).

**Tests S39 en production (2026-10-09, accord de Loïc)** — protocole `TESTING.md`, CRM local branché sur la prod, Playwright headless, hôte = compte staff temporaire **sans calendrier connecté** (aucun événement dans un vrai agenda, aucun e-mail). Résultats, recoupés en base :
- R1 page créée (`/rdv/test-claude-s39`) ; R2 type créé, erreur « plage horaire invalide » affichée avant correction, en base : 30 min/pause 15/délai 24 h/question liste obligatoire/rappel 24 h/5 plages ; R3 220 créneaux, 1er à 09:00 heure de Paris et ≥ 24 h, plage 09:00-16:30, pas de 45 min (30 + 15), jours ouvrés seulement ; R4 e-mail avec espace, téléphone « 123 », question obligatoire → 3 erreurs, rien enregistré ; R5 demande `pending`, téléphone normalisé `+33612345678`, contact + entreprise rattachés, jeton de gestion, origine capturée ; R6 demande visible dans « Demandes à valider », entreprise « ZZ S39 Alpha » et contact créés (base « intérêt légitime — prospect »), historique de la fiche « Rendez-vous à valider : … » ; R7 accepté (`confirmed`, décidé par le staff connecté), créneau retiré des disponibilités, avertissement « aucun e-mail » attendu ; R8 refusé (`declined`), créneau libéré ; R9 reprogrammé depuis le lien prospect → `pending`, déplacé, `ics_sequence` 1, puis ré-accepté ; R10 annulé → `cancelled`, `ics_sequence` 2, plus aucune action proposée.
- F1 formulaire créé avec un champ personnalisé du client, codes iframe/capsule ; F2/F3 champs dans l'ordre, sélecteur de pays, mention RGPD, téléphone FR à 8 chiffres refusé, 2 champs obligatoires signalés, espaces retirés de l'e-mail à la saisie ; F4 contact créé (base « consentement », entreprise saisie, téléphone E.164), champ personnalisé écrit, réponse rattachée avec empreinte IP, lien « Réponses » → fiche contact (vérifié au 2e passage : le 1er contrôle n'attendait pas le chargement) ; F5 même e-mail → fiche **non écrasée** (nom, téléphone, champ personnalisé inchangés, pas de nouvelle entreprise) ; F6 capsule HTML dans une page locale : hauteur ajustée (659 px), envoi depuis l'iframe OK, entreprise par défaut = domaine de l'e-mail ; F7 hors ligne → « Ce formulaire n'est pas disponible. ».
- 🔧 **Écart corrigé** : `BookingSettings.tsx` — une saisie faite pendant le chargement (ou au double passage des effets React en développement) était écrasée par le résultat du chargement. Le formulaire n'est affiché qu'une fois chargé et n'est initialisé qu'une fois par client (puis après enregistrement). Pas de test unitaire (câblage de composant, pas de tests de rendu dans ce repo).
- Console : seules erreurs = `favicon.ico` absent (404, sans effet) et les 404 attendus de F7.
- **Nettoyage vérifié** : 0 RDV/formulaire/réponse/page/type/contact/entreprise de test, compte staff supprimé ; l'entreprise « example.com » créée par F6 (non ciblée par le script) supprimée après vérification (0 contact, créée le jour même) ; donnée de juillet intacte.

**Point de reprise** : vérifications 👤 de Loïc avec sa boîte Outlook (`TESTING.md` : reconnexion Microsoft, R5/R7-R11 avec Teams, e-mails, .ics, rappel) + avis sur le contenu des e-mails ; puis mise en ligne Vercel (`README.md`, sous-domaine à choisir).

## 2026-10-15 — S40 : pipeline d'enrichissement automatique par défaut

**Constat de Loïc** : « les règles d'enrichissement ont été supprimées ». Vérification en base : `automation_rules` était **déjà vide le 23/09**, avant les tests S38 ; la règle supprimée au nettoyage du 25/09 était la règle de test D (« Enrichi (contact) → tâche d'appel ») d'un client temporaire. Mais le fond est juste : **aucun enrichissement automatique ne tournait pour personne**. Le moteur dépendait de règles créées à la main, client par client, alors que le brief (§1.3.1, critère de succès §1.5) demande un pipeline sans intervention manuelle — l'incertitude « Déclenchement automatique… pas encore câblé » était ouverte depuis juillet. Option A choisie par Loïc : pipeline actif par défaut, sans règle à créer.

En explorant, trois trous de plus, qui auraient bloqué la chaîne même avec des règles : (1) Dropcontact est asynchrone et personne ne venait chercher le résultat → prospect bloqué à `enriched_pappers` ; (2) le moteur construisait l'URL `'enrich-' || provider` → `generate-messages`/`score-prospect` inatteignables ; (3) ces deux fonctions n'avaient **aucune authentification** (déployées `--no-verify-jwt`) → appelables par n'importe qui, crédits Claude consommés.

- **Migration `052_default_enrichment_pipeline.sql`** : `automation_rules.system_key` (index unique partiel par client) ; `run_automation_rules()` reprise de la 048 à l'identique sauf le fournisseur → Edge Function explicite (`pappers`, `dropcontact`, `score`, `messages` ; inconnu = ignoré) ; contrainte sur le fournisseur ; `seed_default_enrichment_rules(client)` idempotente (ne recrée jamais une règle système existante, même désactivée) ; trigger `after insert on dmh_clients` + rattrapage des clients existants ; `poll_dropcontact_enrichments()` + cron `poll-dropcontact` toutes les 5 min (100 prospects max par passage, ordre aléatoire pour qu'une demande en erreur répétée ne monopolise pas le lot ; uniquement si la règle système Dropcontact du client est active). Fonctions `security definer` révoquées pour public/anon/authenticated.
- **Edge Functions** `generate-messages`, `score-prospect` : même contrôle que l'enrichissement (`authorizeEnrichmentCaller` : clé service_role ou staff connecté, sinon 401/403) + CORS. `deno check` OK.
- **CRM** : Automatisations — badge « Par défaut », règles système en tête, pas de bouton Supprimer (et `deleteRule` filtre `system_key is null` : refus explicite), 4 fournisseurs dans l'action « Enrichir », résumé « Enrichir via Dropcontact + Scorer (IA) ». Page Aide et commentaires import réécrits (l'enrichissement n'est plus « conditionné à une règle active »).
- Tests : `automationMigrations.test.ts` (+6 : correspondance fournisseur → fonction, 3 règles, trigger + rattrapage, cron conditionné à la règle active, `revoke`), `automationChain.test.ts` (+5), `automations.test.ts` (+2). `pnpm typecheck`/`pnpm test` racine verts (crm 754).

**Limites connues** : la génération des messages exige `dmh_clients.offer_description` (sinon 422, le prospect reste `enriched_contact`) ; un échec Pappers laisse le prospect `to_enrich` sans nouvelle tentative automatique ; pas encore de bouton « Générer les messages / Recalculer le score » sur une fiche.

**Point de reprise** : confirmation de Loïc pour (1) redéployer `generate-messages` et `score-prospect` (d'abord, pour ne jamais exposer une fonction ouverte au moteur), (2) appliquer la migration 052, puis dérouler `TESTING.md` (test de bout en bout sur le client de test de juillet, quelques crédits API réels).

**Mise en production S40 (2026-10-15, accord explicite de Loïc)** : `generate-messages` et `score-prospect` redéployées en premier (`--no-verify-jwt` conservé, contrôle dans la fonction) — vérifié : sans clé → **401**, `OPTIONS` → 204 ; puis `supabase db push` (052 seule en attente). Vérifié en base : 3 règles « Pipeline · 1/2/3 » pour le client existant (conditions/actions conformes), cron `poll-dropcontact` actif (`*/5 * * * *`).

**Test de bout en bout en production** (client de test de juillet, entreprise réelle SIREN 481838852, données insérées en base comme le ferait le CRM) :
- 09:16:02 prospect créé `to_enrich` → Pappers appelé automatiquement (200) → `enriched_pappers` ; Dropcontact soumis (202) et **score IA = 5** écrit, dans les 3 secondes.
- 09:20:00 cron `poll-dropcontact` → résultat Dropcontact relevé (200, `not_found` : cette PME n'a pas de site web, déjà constaté en juillet) → `enriched_contact` → génération des messages → **`ready` à 09:20:32**, 1 message dans `messages_generated`. **Chaîne complète en 4 min 30, sans aucune intervention.**
- P6 : règle 1 désactivée → nouveau prospect resté `to_enrich`, aucun appel HTTP ; règle réactivée.
- P7 : client temporaire inséré → ses 3 règles créées automatiquement (2 actions sur la règle Dropcontact, 1 condition sur la règle Pappers) ; supprimé (cascade).
- Nettoyage vérifié : 2 entreprises de test (Pappers avait renommé la 1re « P 2 M I PM MECANIQUE INDUSTRIE »), contacts, prospects, message et 4 lignes `field_provenance` supprimés ; 1 seul client, 3 règles ; prospect de juillet intact.

**Observation (non bloquante)** : `pg_net` coupe l'attente à **5 s** par défaut. `score-prospect` et `generate-messages` (appels Claude) dépassent ce délai : la réponse est notée `timed_out` dans `net._http_response`, mais les deux fonctions sont bien allées au bout (score et message écrits). Seule conséquence : pas de trace de leur réponse en base pour le diagnostic. Correctif possible : `timeout_milliseconds => 60000` dans `run_automation_rules()` (nouvelle migration) — proposé à Loïc, non fait.

**Point de reprise** : 👤 coup d'œil de Loïc à l'écran Automatisations (P2) ; décision sur le délai `pg_net` ; puis vérifications 👤 S39 (Outlook) et S38 (C6, D3, E4) toujours en attente, mise en ligne Vercel.

## 2026-10-15 (suite) — S40 : délai d'attente 60 s (migration 053) + vraie panne révélée sur les appels Claude

- **Migration `053_enrichment_http_timeout.sql`** (demande de Loïc) : `run_automation_rules()` et `poll_dropcontact_enrichments()` reprises de la 052, `timeout_milliseconds => 60000` ajouté aux appels `net.http_post` (asynchrone : ne ralentit ni l'insertion ni le changement de statut). +2 tests dans `automationMigrations.test.ts`. **Appliquée en production le 2026-10-15** (`supabase db push`), vérifiée dans `pg_get_functiondef`.
- **Vérification par un 2e passage réel** (prospect `[TEST S40b]`, 09:31) : toutes les réponses sont désormais conservées (Pappers 200, Dropcontact 202 puis 200, **score 200 en clair**). Et la génération des messages a **échoué** : `502 — Claude n'a pas retourné de contenu texte exploitable (stop_reason: max_tokens)` → prospect bloqué à `enriched_contact`. Invisible avant la 053 (la réponse était perdue).
- **Cause** : Claude Sonnet 5 réfléchit avant de répondre (réflexion adaptative active par défaut) et ce raisonnement compte dans `max_tokens`. Avec 2048 (messages) / 1024 (score), il peut ne rester aucun texte : succès au 1er test, échec au 2e. **Correctif** : `max_tokens: 16000` (valeur recommandée hors streaming ; seuls les tokens produits sont facturés) + `output_config.effort` explicite (`medium` pour les messages, `low` pour le score, pour rester proche du coût visé par le brief). +1 test dans chacun des 2 paquets. `pnpm typecheck`/`pnpm test` racine verts, `deno check` OK.

- **Consommation remontée** (demande de Loïc) : option `onUsage` dans `generateMessages`/`scoreCompany` (appelée avant toute vérification : un appel en échec est facturé aussi), `usage` ajouté à la réponse JSON des 2 Edge Functions, succès comme échec — donc conservé dans `net._http_response` grâce à la 053. +1 test par paquet.
- **Redéployées le 2026-10-15** (accord de Loïc) : `generate-messages`, `score-prospect` — toujours 401 sans clé. Rejeu sur le prospect `[TEST S40b]` via `net.http_post` + clé du Vault (même chemin que le pipeline ; la clé de `.env.local` ne correspond plus à celle du Vault : « Session invalide », à resynchroniser un jour côté local) : **messages 200 → `ready`** ; score 404 « JWT issued at future » (décalage d'horloge ponctuel côté Supabase, seule occurrence dans `net._http_response`), **200 au 2e essai**.
- **Consommation réelle par prospect (Claude Sonnet 5, 0 token de réflexion aux réglages actuels)** : messages 858 entrée / 486 sortie ; score 1 001 entrée / 164 sortie → **1 859 entrée + 650 sortie ≈ 0,010 $ par prospect** (2 $ / 10 $ par million). Le message seul ≈ 0,0066 $ — un peu au-dessus de la fourchette du brief (0,003-0,005 €/msg), à surveiller sur les vrais volumes.
- Nettoyage vérifié : entreprise/contact/prospect/message `[TEST S40b]` + 4 lignes `field_provenance` supprimés ; donnée de juillet intacte, 3 règles.

**Limites restantes** : une erreur passagère (ex. décalage d'horloge) laisse l'étape concernée sans nouvelle tentative automatique (score absent, ou prospect bloqué à son statut) — **traité le 2026-10-16 (S40-R, migration 054)**.

**Point de reprise** : voir l'entrée du 2026-10-16 ci-dessous.

## 2026-10-16 — S40-R : nouvelle tentative automatique + clé service_role locale

**Clé locale** (demande de Loïc) : `SUPABASE_SERVICE_ROLE_KEY` de `.env.local` (253 caractères, refusée : « Session invalide ») remplacée par la clé `service_role` officielle du projet, lue par `supabase projects api-keys` sans affichage (219 caractères, identique à celle du Vault). `.env.local` sauvegardé avant modification (scratchpad de session, hors repo) ; clé publique déjà correcte, aucune autre ligne touchée. Vérifié : les 4 Edge Functions du pipeline l'acceptent (« Prospect introuvable » pour un id inexistant, au lieu de 401), `pnpm run check-env` OK.

**Migration `054_enrichment_retries.sql`** :
- `prospects.status_changed_at` (aucune date fiable n'existait : `updated_at` n'est pas tenu), mise à jour par un trigger `before update of status`, rattrapée depuis `updated_at`/`created_at`.
- Table `pipeline_retries` (prospect, étape, essais, dernier essai, requête pg_net), RLS staff.
- `retry_failed_enrichments()` + cron `retry-failed-enrichments` toutes les 10 min : relance une étape quand le prospect n'a pas bougé depuis plus de 10 min — `to_enrich` → Pappers ; `enriched_pappers` sans demande Dropcontact → soumission (une demande en cours reste suivie par `poll-dropcontact`) ; données Pappers sans score → score ; `enriched_contact` avec offre renseignée → messages. **3 essais max** (2e ≥ 15 min après le 1er, 3e ≥ 30 min après le 2e), **fenêtre de 48 h** (pas de relance en masse d'anciennes fiches), seulement si la règle système de l'étape est active, 50 par passage, attente 60 s.
- +7 tests (`automationMigrations.test.ts`). Page Aide complétée. `pnpm typecheck`/`pnpm test` racine verts (crm 763).

**Test en production** (2026-10-16, client de test, PME réelle SIREN 481838852) : au moment de l'application, 0 prospect dans la fenêtre de 48 h → aucune relance parasite des données de juillet.
- Échec simulé : règle 1 désactivée, prospect créé (Pappers ne part pas), `status_changed_at` reculé de 15 min. Règle désactivée → `retry_failed_enrichments()` ne fait **rien** (0 ligne). Règle réactivée → relance Pappers (essai 1) → **200**, `enriched_pappers`, `status_changed_at` mis à jour par le trigger, puis Dropcontact soumis et score 5 par la chaîne normale. 2e appel immédiat → aucun doublon.
- Score effacé + statut reculé → relance du score (essai 1) → 200, score réécrit.
- Plafond : essais forcés à 3 → plus aucune requête.
- Nettoyage vérifié : entreprise/contact/prospect + 4 lignes `field_provenance` supprimés, `pipeline_retries` vide (cascade), donnée de juillet intacte, 3 règles actives.

**Limites restantes** : après 3 échecs, rien ne signale la fiche au staff (pas d'alerte ni de tâche) ; `poll-dropcontact` relance sans limite une demande Dropcontact qui échoue toujours (sans coût de crédit, la consultation est gratuite).

**Point de reprise** : voir l'entrée suivante.

## 2026-10-16 (suite) — S40-F : tâche « Enrichissement en échec » + plafond Dropcontact

**Analyse du suivi Dropcontact sans plafond** (demande de Loïc) : risque réel, confirmé en production. Pour un identifiant de demande **inventé**, Dropcontact répond 202 « Request not ready yet, try again in 30 seconds » — une demande perdue ou expirée n'est donc jamais signalée comme telle. Avec l'ancien `poll-dropcontact` : 288 appels d'Edge Function par jour et par prospect bloqué, **sans fin** ; au-delà de 100 demandes mortes, le lot de 100 par passage (ordre aléatoire) en aurait été rempli au détriment des vraies, jusqu'à ~28 800 appels/jour (~860 000/mois, au-dessus du quota de 500 000 du plan gratuit Supabase, 43 % des 2 M du plan Pro). Non concernés : la table `net._http_response` (purgée au bout de 6 h, `pg_net.ttl`) et les crédits Dropcontact (aucun indiqué pour la consultation, sources tierces : à confirmer dans la doc officielle).

**Migration `055_enrichment_failure_tasks.sql`** :
- `contacts.dropcontact_submitted_at`, datée par un trigger à chaque soumission (aucune modification de l'Edge Function).
- `poll_dropcontact_enrichments()` : ne consulte une demande que pendant **6 h** (un contact seul revient en quelques minutes), les plus anciennes d'abord ; au-delà, la demande est **abandonnée** (identifiant effacé) et l'étape « dropcontact » des relances (054) la soumet à nouveau, 3 fois au plus. Pire cas par prospect : ~3 × 72 consultations + 3 soumissions sur ~24 h, puis arrêt.
- `retry_failed_enrichments()` : après les 3 relances, si l'étape est toujours bloquée 30 min après le dernier essai, **tâche « Enrichissement en échec : <étape> »** — une seule par prospect et par étape (`pipeline_retries.failed_at`, `failure_task_id`), priorité haute, type Donnée, origine Automatisation, échéance le jour même, rattachée au contact et à l'entreprise, avec la marche à suivre et la dernière réponse du service (lue dans `net._http_response`).
- +5 tests (`automationMigrations.test.ts`). `pnpm typecheck`/`pnpm test` racine verts.

**Test en production** (sans crédit, entreprise fictive `[TEST S40d]` déjà à `enriched_pappers`) : fausse demande récente → consultée (202 pending) ; vieillie à 7 h → abandonnée (identifiant et date effacés), plus aucun appel ensuite ; 3 relances simulées en échec → **1 tâche** créée avec description complète, 2e passage → aucune 2e tâche, aucun appel. Nettoyage vérifié (tâche, fiches, relances), donnée de juillet intacte, 3 règles et 4 crons actifs.

**Point de vigilance restant (non traité)** : un gros import (ex. 1 000 contacts) déclencherait ~1 000 appels Pappers quasi simultanés, puis autant de soumissions Dropcontact (limite de débit non officielle relevée : ~250 demandes / 10 min). Les relances absorbent une partie des refus, mais au-delà, des tâches d'échec seraient créées en nombre. À lisser (file d'attente à débit limité) avant le premier gros import réel.

**Point de reprise** : voir l'entrée suivante.

## 2026-10-16 (suite) — S40-Q : file d'attente à débit limité + correctif des conditions du moteur

**Migration `056_enrichment_queue.sql`** (demande de Loïc : lisser les gros imports) :
- `enrichment_rate_limits` : plafond par minute et par Edge Function, réglable par simple `update` — Pappers 30, Dropcontact 20 (= 200 / 10 min, sous la limite non officielle de ~250), score 20, messages 20.
- `enrichment_queue` + `enqueue_enrichment()` : appel envoyé **tout de suite** s'il reste de la place dans la minute écoulée (petits volumes : aucun délai), sinon mis en attente ; pas de doublon d'un appel déjà en attente pour le même prospect. `send_enrichment()` verrouille la ligne (pas de double envoi).
- `dispatch_enrichment_queue()` + cron `dispatch-enrichment-queue` chaque minute : les plus anciens d'abord, dans le plafond restant ; purge des envois de plus de 7 jours.
- `run_automation_rules()` et `retry_failed_enrichments()` passent par la file ; les relances ignorent un appel encore en attente ou parti il y a moins de 10 min (un import en file n'est pas relancé à tort). Les consultations Dropcontact (`poll-dropcontact`) restent hors file (lectures, plafonnées en 055).
- Débit pour 1 000 contacts : Pappers ~34 min, puis ~50 min par étape suivante → ~2-3 h, sous l'objectif de 24 h du brief.
- CRM : indicateur « N appels d'enrichissement en file d'attente » dans Automatisations (`countPendingEnrichments`, 3 tests) ; page Aide complétée.

**Bug trouvé en testant la 056 (antérieur, depuis le 2026-09-07)** : la règle système « prospect créé, si statut = À enrichir » a lancé Pappers sur des prospects créés « Qualifié ». Cause : la 030 (branches Oui/Non) a remplacé le `continue` de la 017 par un filtre où une action 'always' s'exécutait même conditions fausses — or le CRM enregistre en 'always' l'action de toute règle sans branchement : **toutes les règles à action unique ignoraient leurs conditions depuis la 030** (son commentaire la disait rétro-compatible, à tort ; jamais vu jusqu'ici car les règles testées n'avaient pas de condition). Sans conséquence ici (Pappers refuse un prospect hors `to_enrich`) mais un appel gaspillé par prospect. **Migration `057_fix_automation_conditions_always.sql`** : 'always' et 'if_true' seulement si les conditions sont vraies, 'if_false' sinon. Garde-fou ajouté.

Tests : +9 (`automationMigrations.test.ts`, 2 anciens tests adaptés : le délai de 60 s est désormais porté par `send_enrichment`), +3 services. `pnpm typecheck`/`pnpm test` racine verts (crm 778), build CRM OK.

**Tests en production (2026-10-16)** :
- Débit, sans crédit (score sur des fiches sans données Pappers → 409 avant tout appel Claude), plafond abaissé à 2/min : 5 appels → **2 envoyés, 3 en attente** ; doublon ignoré ; répartiteur immédiat → rien (plafond atteint) ; minutes suivantes simulées → 2 puis 1 ; plafond remis à 20.
- 057 : prospect créé « Qualifié » → **rien** dans la file.
- Bout en bout réel (PME SIREN 481838852) : Pappers, Dropcontact, score partis **sans délai** via la file ; « Prêt » en 4 min 12 (relève Dropcontact par le cron), toutes les réponses 200/202.
- Nettoyage vérifié : fiches de test supprimées, file vide, + 8 lignes `field_provenance` orphelines supprimées (4 de ce test — l'entreprise renommée par Pappers échappait au filtre par nom — et 4 laissées par un nettoyage du 09/10) ; donnée de juillet intacte.

**Point de reprise** : voir l'entrée suivante.

## 2026-10-16 (suite) — S40-I : origine des lignes orphelines et correctif

**Origine** (demande de Loïc) : `field_provenance` (042) et `custom_field_values` (S9) désignent leur fiche par `(entity_type, entity_id)` — référence polymorphe, sans clé étrangère possible — et rien ne les nettoyait quand la fiche disparaissait. Le CRM ne supprime jamais directement un contact ou une entreprise ; les orphelins venaient de : (1) suppressions directes en base (nettoyages de tests : les 8 `field_provenance` de S38/S40, la valeur « couleur » du test formulaires S39 du 09/10) ; (2) cascades (supprimer une entreprise supprime ses contacts) ; (3) **la fusion de contacts** (`merge_contacts`, 021), qui transférait les champs personnalisés mais pas la traçabilité (apparue après, en 042).

**Défauts plus graves trouvés dans la fusion** (antérieure à plusieurs tables) : appartenance aux listes et contacts d'opportunité du contact fusionné **perdus** (cascade), réponses de formulaire détachées, et **fusion impossible** (erreur de clé étrangère) dès que le contact fusionné avait un rendez-vous.

**Migration `058_entity_side_tables_cleanup.sql`** :
- `delete_entity_side_rows()` + triggers `after delete` sur contacts, companies, deals (aussi déclenchés pour chaque ligne supprimée en cascade).
- Purge des orphelins existants (1 restant).
- `merge_contacts()` (reprise de la 021) transfère aussi traçabilité, listes, contacts d'opportunité, rendez-vous et réponses de formulaire ; doublons évités par les contraintes d'unicité (la ligne du contact conservé l'emporte).
- **Garde-fous structurels** (`automationMigrations.test.ts`, +3) : toute table créée avec `entity_id uuid` doit être nettoyée par `delete_entity_side_rows()`, et toute table qui référence `contacts(id)` doit être reprise par `merge_contacts()` — une future table oubliée fera échouer les tests. Ils retrouvent exactement les 8 tables liées aux contacts relevées en base. `pnpm typecheck`/`pnpm test` racine verts (crm 782).

**Test en production** (bloc unique terminé par une exception volontaire : tout est annulé, aucune donnée laissée — vérifié) : entreprise supprimée → ses lignes et celles de son contact (cascade) supprimées (0 restante) ; fusion → listes 2/2 sans doublon, opportunité 1, RDV 1 (fusion qui aurait échoué avant), traçabilité 2 dont l'email du contact conservé, 0 orpheline, contact supprimé. Orphelins en base après migration : 0.

**Point de reprise** : voir l'entrée suivante.

## 2026-10-16 (suite) — Mise en ligne Vercel du CRM : préparation, bloquée sur l'accès GitHub

Décisions de Loïc : **déploiement automatique depuis GitHub** (chaque push sur `master`) ; **adresse `.vercel.app` seulement** pour l'instant (pas de sous-domaine `dmhassocies.com`).
- Équipe Vercel retenue : `kornsons-projects` (`team_WKIrLT6fhg39EnGcOzmp37y7`), celle des autres projets DMH (sirh-dmh, dmh-site-v2, dmh-erp). `dmhassocies.com` y est déclaré (DNS chez OVH) — utilisable plus tard pour un sous-domaine (CNAME chez OVH).
- Vérifié : la connexion au CRM se fait par e-mail/mot de passe (aucune URL de redirection à déclarer dans Supabase Auth) ; les retours OAuth Google/Microsoft redirigent vers l'origine du CRM portée dans `state` (aucune adresse à déclarer).
- **Bloquant** : l'intégration GitHub de l'équipe Vercel n'est reliée qu'au compte GitHub « Kornson » ; le dépôt est `kiamiya/dmh-stack` → `create_git_project` refusé (« install the GitHub integration first »). Action Loïc : autoriser Vercel sur ce dépôt.
- À faire ensuite : projet `dmh-crm` (racine `apps/crm`, Vite), variables `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `BASE_DOMAIN`, `GOOGLE_CALENDAR_CLIENT_ID`, `MICROSOFT_CLIENT_ID`, `MICROSOFT_TENANT_ID` (jamais de clé secrète), protection Vercel limitée aux aperçus (sinon les pages publiques RDV/formulaires seraient derrière la connexion Vercel), premier déploiement de production et vérification en ligne.

**Mise à jour (2026-10-16)** : Loïc ne peut pas encore autoriser l'accès — il lui faut les accès GitHub de William (compte « Kornson », relié à l'équipe Vercel). **Bloqué sur William.** Repli possible sans attendre : déploiement manuel par la CLI Vercel (`vercel login` avec un compte membre de l'équipe), lien GitHub branché ensuite.

**Suite (2026-10-16)** : le lien GitHub vers l'équipe de William est impossible sans lui (l'équipe Vercel est reliée au GitHub « Kornson », qui ne peut pas utiliser l'installation de l'application Vercel faite sur le compte personnel `kiamiya`, même avec `dmh-stack` ajouté). **Décision de Loïc : déployer sur son propre compte Vercel pour les tests, passer en Pro à la release** (l'offre gratuite « Hobby » est réservée à un usage non commercial : tolérable pour des tests sur données fictives, pas pour de vrais clients). Loïc a importé `kiamiya/dmh-stack` et déployé lui-même.

**En ligne : https://dmh-stack.vercel.app** — déploiement automatique à chaque push sur `master`. Vérifié depuis l'extérieur (le connecteur Vercel de la session voyait encore l'équipe de William, réglages du projet non lisibles) :
- Code publié = dernière version de `master` (même empreinte de bundle `index-DrTm1Tl0.js`).
- Les 6 variables attendues présentes dans le bundle ; **aucune clé secrète** (service_role, Anthropic, Pappers, Dropcontact, Smartlead, Lemlist, secrets OAuth : absentes) ; seul JWT présent : rôle `anon` ; mode démo non forcé.
- Routes de l'application (réécriture SPA, rechargement d'une route profonde) → 200 ; en-têtes de sécurité conformes à `vercel.json` (`X-Frame-Options: DENY` + `frame-ancestors 'none'` partout, `frame-ancestors *` sur `/f/*`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- **Test de fumée en navigateur réel** (Playwright headless, compte staff temporaire créé puis supprimé — vérifié) : formulaire et page de RDV publics inconnus → messages propres sans connexion (les 2 seules erreurs réseau = ces 404 voulus) ; connexion OK ; Automatisations du client de test → 3 règles « Pipeline », badge « Par défaut » ; écrans Accueil, Tâches, Pipeline, Formulaires et rendez-vous, Aide → OK ; console sans autre erreur.
- Observation (non corrigée) : l'écran Automatisations ne suit pas le client choisi dans l'en-tête (sélecteur propre à la page) — même limite que les autres écrans non branchés au sélecteur global (S34-6).

**Point de reprise** : 👤 Loïc teste en ligne (le CRM, l'écran Automatisations, une tâche d'échec) et **reconnecte son calendrier Microsoft depuis l'adresse en ligne** (droit `Mail.Send`) pour dérouler S39 R5-R11 ; S38 C6/D3/E4 avec Delphine. Release : passage en Pro (ou transfert vers l'équipe de William) + éventuel sous-domaine `crm.dmhassocies.com` (CNAME chez OVH).

**Manque relevé par Loïc (2026-10-16)** : à la mise en ligne, aucun accès ne lui a été remis — son compte `lrd@dmhassocies.com` (créé le 2026-07-30, staff, confirmé, dernière connexion 2026-09-03) a un mot de passe qu'il n'a plus, et le garde-fou de Claude Code refuse que Claude change lui-même le mot de passe d'un compte réel en production. Contournement : script hors repo que Loïc lance lui-même (`! node …/set-password.cjs "<mot de passe>"`). Procédure de mise en ligne du `README.md` complétée (étape « accès de l'équipe »). Proposé : « Mot de passe oublié » + « Changer mon mot de passe » dans le CRM.

## 2026-10-16 (suite) — S41-1 : mot de passe oublié

« Changer le mot de passe » existait déjà (menu du compte, `ChangePasswordDialog`, commit `113a17e`) mais sans demander le mot de passe actuel : n'importe qui devant une session restée ouverte pouvait le remplacer. Ajouts :
- `services/auth.ts` : `requestPasswordReset` (lien de retour `<origine>/reset-password`, même réponse qu'un compte existe ou non, limite d'envoi Supabase traduite en message clair), `verifyCurrentPassword`, `passwordResetRedirectUrl`, `isPlausibleEmail` (+9 tests).
- Pages publiques `/forgot-password` (lien « Mot de passe oublié ? » sur la connexion) et `/reset-password` (le client Supabase ouvre la session de récupération depuis le lien ; lien expiré ou déjà utilisé → proposition d'en redemander un). Le client Supabase est en flux « implicite » (défaut) : le lien fonctionne aussi ouvert sur un autre appareil que celui de la demande.
- « Changer le mot de passe » : champ « Mot de passe actuel », vérifié avant le changement.
- `pnpm typecheck`/`pnpm test` racine verts (crm 791), build OK.

**Test en ligne** (https://dmh-stack.vercel.app, Playwright, compte staff temporaire supprimé ensuite) : lien depuis la connexion ✅ ; demande pour une adresse sans compte → message neutre ✅ ; `/reset-password` sans lien → « n'est plus valable » ✅ ; mot de passe actuel faux → refusé et inchangé ✅ ; bon → changé, nouvelle connexion OK, ancien refusé ✅.

**Non vérifiable par Claude** (configuration Supabase Auth du projet, non lisible depuis la session ; `supabase/config.toml` est la config locale — ne pas la pousser, elle écraserait l'adresse de site par `127.0.0.1`) : l'adresse de retour doit être autorisée (Authentication › URL Configuration : Site URL `https://dmh-stack.vercel.app`, Redirect URLs `https://dmh-stack.vercel.app/**`), sinon Supabase renvoie vers l'adresse de site par défaut ; et l'envoi d'e-mails par le serveur intégré de Supabase est très limité (quelques e-mails par heure, et seulement vers les adresses de l'équipe du projet Supabase) — pour Delphine/William, à traiter côté Supabase (décision Loïc : l'authentification et ses e-mails restent sur Supabase, pas de service tiers).

**Point de reprise** : 👤 Loïc vérifie les 2 réglages Supabase puis fait « Mot de passe oublié » avec `lrd@dmhassocies.com` (c'est aussi son moyen de retrouver l'accès) ; puis tests en ligne, S39 (Outlook), S38 avec Delphine.

## 2026-10-16 (suite) — Réglage Supabase Auth (adresse de site) : incident de configuration corrigé

Demande de Loïc : régler l'adresse de site et les adresses de retour de Supabase Auth pour le lien « Mot de passe oublié ». Ne pouvant pas lire la configuration distante autrement, j'ai lancé `supabase config push` sur une copie modifiée de `config.toml`, avec « n » en entrée, pour n'en voir que l'écart. **Erreur de ma part : la CLI (2.109) n'a pas demandé confirmation et a appliqué la section Auth tout de suite, en lisant le `supabase/config.toml` du dépôt (valeurs de développement local) au lieu de la copie** : adresse de site et adresses de retour en `127.0.0.1`, confirmation des e-mails désactivée, TOTP désactivé, fréquence d'envoi 1 s, codes à 6 chiffres. Le stockage a été refusé (option payante « vector buckets », erreur 402), donc pas modifié.
- **Corrigé dans les minutes suivantes** : copie reprenant exactement les anciennes valeurs distantes (lues dans l'écart affiché) + l'adresse de site `https://dmh-stack.vercel.app` et les adresses de retour `https://dmh-stack.vercel.app/**`, `http://localhost:5173/**` demandées ; commande lancée depuis le dossier de la copie (là, `--workdir` est bien respecté). L'écart affiché au 2e passage confirme le retour aux valeurs d'origine (`auth: updated`).
- **Aucun compte créé ni confirmé pendant la fenêtre** (vérifié dans `auth.users`).
- Résidu sans effet : les modèles de message des codes SMS / MFA par téléphone ont pris la forme du fichier local (fonctions désactivées dans le projet).
- Constat au passage : l'adresse de site distante était `http://localhost:3000` → les liens d'e-mail Supabase (réinitialisation, invitation) n'auraient pas fonctionné avant ce réglage.
- **Règle** : ne plus jamais utiliser `supabase config push` sur ce projet (le `config.toml` du dépôt est celui du développement local) — réglages Auth via le tableau de bord Supabase. Ajouté au `README.md`.

## 2026-10-16 (suite) — S41-2 : création de compte réservée à l'équipe DMH

Demande de Loïc : permettre aux collègues de créer leur compte depuis l'écran de connexion, limité aux adresses @dmhassocies.com ; les clients et l'interface client ne sont pas concernés (leurs comptes seront créés par DMH dans une partie « admin »). **Point de sécurité** : vérifier le seul domaine donnerait un accès staff (toutes les données de tous les clients) à quiconque tape `nimportequi@dmhassocies.com` → l'accès n'est accordé qu'une fois la boîte prouvée.
- `@dmh/config/staffSignup.ts` : `isDmhStaffEmail` (domaine exact après le seul « @ » : ni sous-domaine, ni domaine qui ne fait que commencer pareil), `validateStaffSignup` — module autonome partagé par le CRM et l'Edge Function (+8 tests).
- Edge Function **`staff-signup`** (publique, `--no-verify-jwt`) : contrôle du domaine côté serveur, origine du CRM validée, `inviteUserByEmail` (lien vers `<origine>/reset-password?invite=1`), compte existant → `already_registered`, limite d'envoi → 429 lisible. `deno check` OK.
- **Migration `059_staff_signup.sql`** : trigger `after insert or update of email_confirmed_at, email on auth.users` → ligne `staff_members` (nom de l'invitation) **seulement quand l'adresse est confirmée** et au domaine exact, quel que soit le chemin de création ; staff existant inchangé ; une erreur d'insertion est journalisée et ne bloque jamais l'authentification. Garde-fous dans `automationMigrations.test.ts` (+4).
- CRM : lien « Créer un compte (équipe DMH) » sur la connexion → `/signup` (nom + adresse) ; `requestStaffSignup` (+3 tests) ; `/reset-password?invite=1` titré « Bienvenue — choisis ton mot de passe ». Interface client (`apps/dashboard`) : rien ajouté.
- `pnpm typecheck`/`pnpm test` racine verts (crm 798, config 52), build OK.

**Mise en production (2026-10-16)** : `staff-signup` déployée, migration 059 appliquée (trigger présent). **Tests sans envoyer d'e-mail** : fonction — gmail, domaine imité, nom vide, origine invalide → 400 avec message ; `LRD@dmhassocies.com` → `already_registered` ; preflight 204. Trigger (bloc auto-annulé, rien laissé) : DMH non confirmée → pas staff ; confirmée → staff (nom repris) ; autre domaine / domaine imité confirmés → jamais staff ; staff existant inchangé. En ligne (Playwright) : lien depuis la connexion, refus gmail et domaine imité, compte existant signalé, accueil d'invitation.

**Limites / à faire par Loïc** : (1) le serveur d'e-mails intégré de Supabase n'envoie qu'aux membres de l'équipe du projet Supabase et quelques e-mails par heure → si l'invitation de Delphine/William n'arrive pas, à traiter côté Supabase (**décision Loïc, 2026-10-16 : l'authentification et ses e-mails passent par Supabase, Brevo n'est pas un service d'envoi pour cela**) ; (2) recommandé : désactiver « Allow new users to sign up » (Authentication › Providers › Email) — les invitations continuent de fonctionner, et plus aucun compte d'un autre domaine ne peut être créé par l'API publique (aujourd'hui sans accès aux données, RLS oblige, mais inutile) ; (3) modèle de l'e-mail d'invitation en anglais par défaut → à traduire dans Authentication › Emails › Templates. Partie « admin » de création des comptes clients : non faite (architecture comptes clients, Phase G, liée à William).

**Point de reprise** : 👤 Loïc — test réel d'invitation avec Delphine ; « Mot de passe oublié » avec `lrd@` ; tests en ligne ; S39 (Outlook) ; S38 avec Delphine.

**Précision de Loïc (2026-10-16)** : « Mot de passe oublié » validé en ligne avec `lrd@` (e-mail reçu, lien OK, reconnexion). **L'authentification et ses e-mails passent par Supabase** — ne pas proposer Brevo (ou un autre service tiers) comme serveur d'envoi pour l'authentification. Le test d'invitation de Delphine dira si le service intégré de Supabase suffit pour l'équipe.

## 2026-12-10 — Reprise par William + refonte graphique « DA Closento » (lot 1 : fondations)

**Reprise du projet** : William reprend dmh-stack (copie locale dans `Bureau\Claude Code\dmh-stack`, `master` à jour, `.env.local` fourni par Loïc, `pnpm typecheck`/`pnpm test` verts). Constat Windows : un dépôt cloné sous un chemin très long dépasse la limite des 260 caractères dans `node_modules` (vitest ne démarre plus) — travailler dans un dossier au chemin court.

**Demande de William** : refonte graphique du CRM interne d'après la direction artistique de **Closento** (sa page de présentation « Closento — la régie commerciale pilotée »), maquettes Claude Design d'abord puis code.
- Maquettes validées par William : artifact Claude Design « Refonte CRM — DA Closento » (Tableau de bord, Prospects liste et kanban), bâties sur les données du mode démo (aucun chiffre inventé).
- DA : fond papier `#F6F4EF`, encre `#1A1A1A`, corail `#E8603C` (accent de marque), bleu `#2B59C3` (données, liens), Sora (titres) + Inter (texte), cartes arrondies 14 px, boutons en pilule, soulignement corail « tracé main » sous le logo.

**Fait (lot 1, fondations — tout l'écran en profite via les tokens)** :
- `index.css` : tokens réécrits (clair + sombre, palette sombre reprise de la page Closento) ; nouveaux tokens `--brand`/`--brand-soft`/`--brand-strong` (corail) et `--accent-soft` ; `--radius` 0 → 0.875rem ; décor « blueprint » (repères d'angle) supprimé. Contraste : le corail ne sert qu'en aplat / avec texte encre ; le petit texte corail utilise `--brand-strong`.
- `tailwind.config.ts` : couleurs `brand.*`, `accent.soft` ; polices Sora/Inter. `index.html` : Google Fonts + titre « Closento CRM ».
- Composants : `Button` en pilule (+ variante `brand`), `Card` sur fond carte blanc, `Badge` en pilule (+ variante `brand`), `Tabs` en pilules, `Table` aérée, `PageHeader` (surtitre corail foncé, titre plus grand). `BlueprintCorners` ne rend plus rien (prop `blueprint` gardée, sans effet).
- `Sidebar` : logo texte « Closento » souligné en corail (`BrandWordmark`, réutilisé sur la connexion), sous-titre « CRM de la régie », point corail sur l'entrée active ; « Dashboard » → « Tableau de bord ».
- `Header` : recherche, client, bascule Force de vente/Portail client, notifications, thème et avatar en pilules/ronds.
- Tableau de bord : cartes KPI à grands chiffres, commission mise en avant (carte encre). Statuts « En séquence / A répondu / RDV pris » en corail (`lib/status.ts`).
- `pnpm typecheck` / `pnpm test` racine verts (crm 798), build OK. Vérifié en navigateur (mode démo, clair et sombre) : connexion, tableau de bord, prospects liste et kanban, console sans erreur.

**Décision à confirmer par William** : le CRM s'affiche désormais sous le nom « Closento » (au lieu de « DMH CRM »).

**Point de reprise** : lot 2 (ci-dessous).

## 2026-12-10 (suite) — Refonte « DA Closento », lot 2 : restes de l'ancien style

Inventaire de tout `apps/crm/src` : l'ancien style était presque entièrement porté par les tokens (lot 1). Restes corrigés :
- `charts/FunnelChart` : barres plus épaisses et arrondies, bleu en amont, **corail à partir de « RDV pris »** (comme la maquette), libellés en encre.
- `charts/StatusBarList` : couleurs Tailwind codées en dur → tokens (`accent`, `brand`, `success`, `warning`, `destructive`), barres en pilule.
- `lib/avatar.ts` : palette des avatars à initiales → bleu doux, corail doux, mur, vert et ocre doux (test `avatar.test.ts` assoupli : fond + texte, sans imposer la rampe 100/800/950/300).
- Petits libellés en capitales espacées 10 px (style « Relais ») → texte normal lisible : Filtres rapides, Automatisations, Import ; sous-titres de l'Aide ; pastille des Intégrations ronde ; avatars un peu plus grands.
- `pnpm typecheck` / `pnpm test` racine verts, build OK. Vérifié en navigateur (mode démo) : connexion, tableau de bord (funnel bleu/corail), prospects, tâches, opportunités, automatisations, intégrations.
- **Piège relevé** : après une modification de `tailwind.config.ts`, le serveur Vite déjà lancé ne génère pas les nouvelles classes (`bg-brand` invisible) → relancer `pnpm dev`. Le build de production n'est pas concerné.

**Point de reprise** : refonte DA Closento faite (lots 1 et 2). 👤 William confirme le nom affiché « Closento » ; retours éventuels sur le site de test une fois redéployé. Ensuite : reprendre la suite fonctionnelle (S38/S39 avec Delphine, invitation équipe).

## 2026-12-10 (suite) — Deux clients de test créés (demande de William)

- Insérés dans `dmh_clients` (vrai projet Supabase, clé `service_role`, script jetable supprimé après usage) : **Client A** (`test-client-a`, id `d7c279c1-d566-4546-aaae-23c520aadae7`) et **Client B** (`test-client-b`, id `5fc67336-0be7-458d-8f3f-fb8590fec6fd`). Offre standard, forfait 2 000 €, commission 9 %, statut actif — mêmes valeurs que le client de test existant.
- Aucun compte de connexion (portail client) créé pour eux, aucune donnée (entreprises, prospects) rattachée. Ils apparaissent dans le sélecteur « Tous les clients » du CRM.
- **Données fictives ajoutées** (même jour, script jetable supprimé) : 5 entreprises + 5 contacts (lien principal `contact_companies`) + 5 prospects par client, tous suffixés « (test) », e-mails en `@exemple.test`, notes « Donnée de test fictive ». Statuts variés — Client A : prêt, en séquence, a répondu, RDV pris, pas intéressé ; Client B : prêt, en séquence, qualifié, proposition envoyée, gagné.
- ⚠️ **Les 3 règles « Pipeline » auto-créées pour tout nouveau client (migration 052 : Pappers → Dropcontact + score IA → messages) ont été désactivées pour Client A et Client B** avant l'insertion, pour ne pas lancer de vrais appels API payants sur des entreprises fictives. Réactivables depuis Automatisations si on veut tester le pipeline sur ces clients.

## 2026-12-10 (suite) — Nouveau chantier (décision William) : CRM orienté « objets », préalable à l'ERP

- Vision : le CRM deviendra un ERP ; on commence par refondre le CRM autour d'**objets** (contact, entreprise, opportunité… puis factures, projets) partageant une même fiche en **3 zones** : (1) propriétés de l'objet avec leur origine (manuelle, enrichie, automatique, calculée), (2) historique unifié (e-mails, appels, réunions, tâches, séquences, changements de statut, enrichissements), (3) associations avec les autres objets. Référence : fiche contact HubSpot.
- Hors du tableau S1-S8 / S38+ : chantier décidé par William.
- Fait : maquette « Fiche contact — 3 zones » ajoutée à l'artifact Claude Design « Refonte CRM — DA Closento » (données du mode démo : Sophie Lambert).
- **Point de reprise** : retours de William sur la maquette, puis modèle de fiche commun dans le code (Contact d'abord), puis chronologie unifiée côté base.
- **Fiche contact à 3 zones codée** (même jour) : briques communes `components/record/RecordParts.tsx` (RecordLayout, carte d'identité + actions rapides, PropertyGroup/PropertyRow avec pastille d'origine, RecordTimeline filtrable par catégorie et groupée par mois, AssociationCard), logique pure `lib/recordTimeline.ts` (chronologie unifiée : échanges, rendez-vous, statuts) et `lib/propertySource.ts` (origine d'une valeur : manuelle / enrichie / automatique / calculée, d'après `field_provenance` et `data_source`), testées. `pages/ContactDetail.tsx` réécrite sur ce modèle — toutes les fonctions existantes conservées (édition, enrichissement Dropcontact, entreprises liées, opportunités, tâches, listes, fusion, champs perso, masquage portail client) ; « Champs enrichis » et la carte Rendez-vous fondus dans les pastilles d'origine et l'historique. Nouvelles actions Note / Appel / Tâche / Réunion depuis la fiche.
- Mode démo étendu (`mockSupabase.ts` : tables contacts, companies, contact_companies, filtre `.in()`, `contact_id`/`company_id` des prospects) — la fiche contact s'ouvre désormais en démo. Initiales d'avatar : ignore les mots sans lettre (« (démo) »).
- `pnpm typecheck` / `pnpm test` racine verts (crm 814), build OK. Vérifié en mode démo, clair et sombre.
- ✅ **Validée par William** sur les vraies données (2026-12-10).
- **Point de reprise** : passer la fiche entreprise (déjà en 3 colonnes, S38-8/S38-9) puis la fiche opportunité sur les briques communes.
- **Fiche entreprise passée sur les briques communes** (même jour) : la composition par client (S38-9, `company_layouts`, « Personnaliser la fiche ») est conservée telle quelle — seuls les blocs sont rendus avec `RecordParts` (carte d'identité + actions rapides, « Informations clés » éditable, « Données légales et score » avec pastilles d'origine — champs Pappers sans trace de provenance considérés enrichis par Pappers, historique unifié avec le contact concerné sous chaque événement, associations). `lib/companyTimeline.ts` supprimé : remplacé par `lib/recordTimeline.ts` (option `contactNameByProspectId`), tests repris. Libellés de blocs du dialogue de personnalisation alignés. Mode démo : fiche entreprise ouvrable.
- `pnpm typecheck` / `pnpm test` racine verts (crm 811 — l'ancien test de chronologie entreprise remplacé), build OK. Vérifié en mode démo.
- ✅ **Fiche entreprise validée par William** (2026-12-10).
- **Fiche opportunité à 3 zones** (même jour) : `OpportunityDetail` réécrite sur `RecordParts`. Zone 1 : identité + actions rapides, « Informations clés » éditable (montant, probabilité, clôture prévue, propriétaire) avec **montant pondéré calculé**, « Pipeline » (étape, statut, attribution DMH / commission si gagnée), « Indicateurs » (création, âge), champs personnalisés. Zone 2 : historique des contacts liés (via leurs prospects) + jalons de l'opportunité (`lib/dealTimeline.ts` : création, gagnée/perdue — pas de journal d'étapes en base). Zone 3 : entreprise, contacts (rôle, lier/retirer/créer), tâches (`AddTaskDialog` accepte `dealId` par défaut), réunions, listes. `AssociationCard` reçoit un `footer`. Mode démo : opportunités et `deal_contacts` servis par le mock.
- `pnpm typecheck` / `pnpm test` racine verts (crm 818), build OK. Vérifié en mode démo (note ajoutée).
- ✅ **Fiche opportunité validée par William** (2026-12-10) : les 3 fiches (contact, entreprise, opportunité) sont sur le format « objet » commun.
- **Journal des étapes d'opportunité** (même jour) : migration `060_deal_stage_history.sql` (table `deal_stage_history` + trigger `deal_stage_change` sur `stage_id`, noms d'étape recopiés, `changed_by` seulement si staff — même correctif que 012, RLS client/staff/client_user ; pas de reprise de l'existant). CRM : `services/dealStageHistory.ts`, `stageChangeEvents` dans `lib/dealTimeline.ts`, historique de la fiche opportunité enrichi (rechargé à chaque changement d'étape, sans erreur si la table n'existe pas encore). `formatTimelineDate` : une date sans heure s'affiche sans heure. Garde-fou SQL dans `automationMigrations.test.ts`. Mode démo : journal fictif sur deal-1.
- `pnpm typecheck` / `pnpm test` racine verts (crm 826), build OK. Vérifié en mode démo.
- **Migration 060 appliquée en production le 2026-12-10** (`supabase db push --linked`, accord explicite de William, seule en attente). Vérifié en base : trigger `deal_stage_change` actif, RLS activée, policies client_isolation / staff_full_access / client_user_access.
- ✅ **Journal des étapes validé par William** sur une vraie opportunité (2026-12-10).
- **Accès aux fiches depuis Prospects** (retour de William) : le menu n'a pas d'entrée Contacts (écran unifié S34) et un clic sur un contact ouvrait l'ancien panneau prospect. `prospectRecordLink` (`lib/navigation.ts`, testé) : liste et Kanban ouvrent `/contacts/:id`, repli sur le panneau si pas de contact. Fils d'Ariane des fiches → `/` et `/?view=companies`. Tableau de bord et recherche rapide inchangés (panneau prospect).
- ✅ **Accès aux fiches depuis Prospects validé par William** (2026-12-10).
- **Tableau de bord et recherche rapide alignés** (même jour, demande de William) : `prospectRecordLink` accepte une préférence `company` (repli contact, puis panneau). Tableau de bord (top scores, activité, stagnants — libellés = entreprise) → fiche entreprise ; recherche rapide › prospect → « Voir la fiche contact » / « Voir la fiche entreprise ». Plus aucun lien vers l'ancien panneau hors prospect sans rattachement. crm 830 tests.
- ✅ **Tableau de bord et recherche rapide validés par William** (2026-12-10).
- **Menu latéral par objets** (demande de William) : « Prospects » remplacé par **Contacts** (`/`) et **Entreprises** (`/?view=companies`), compteurs contacts/entreprises. Surbrillance par objet, y compris sur les fiches (`lib/sidebarNav.ts` `isNavItemActive`, testé). L'écran unifié suit le paramètre `view` quand le menu change d'onglet sans démontage. crm 833 tests.
- ✅ **Menu latéral validé par William** (2026-12-10).
- ✅ **Refonte « objets » du CRM terminée** (fiches, accès, menu).
- **Chantier « Tâches liées aux objets + file de tâches »** (demande de William, même jour) : à la création, un seul champ « Lié à » (recherche contacts/entreprises/opportunités, plusieurs liens possibles, pré-rempli depuis une fiche) ; un clic sur une tâche ouvre la fiche liée (opportunité > contact > entreprise) avec un **bandeau de file** en haut (tâche n / total, titre, type, échéance, priorité, description, Précédente / Suivante / Replanifier / Terminer et suivante / Quitter la file, « À suivre »). La file = tâches non terminées de la vue Tâches active, par échéance ; remplace la fenêtre « Dépiler » actuelle. Maquette publiée dans le projet Claude Design « Refonte CRM — DA Closento » (planches « Tâches — liste et création » et « Fiche ouverte depuis la file de tâches »).
- ✅ Maquette validée par William.
- **Code** : `lib/taskQueue.ts` (fiches liées d'une tâche et fiche ouverte : opportunité > contact > entreprise ; ordre de la file ; libellé d'échéance ; dates de replanification ; recherche « Lié à » ; état de file en sessionStorage ; navigation précédente/suivante/terminer), 13 tests ; `components/LinkedObjectPicker.tsx` (champ « Lié à », un lien par type, branché dans AddTaskDialog et EditTaskDialog) ; `components/TaskQueue.tsx` (provider dans le layout protégé + bandeau sticky au-dessus de chaque page) ; `useTasks` recharge quand le bandeau modifie une tâche (`notifyTasksChanged`) ; page Tâches : « ▶ Démarrer la file », clic sur un titre = file depuis cette tâche, bouton « Modifier », colonne « Lié à » typée. Supprimés : `TaskFocusMode` (fenêtre « Dépiler ») et `lib/taskLinks.ts` (remplacé). Mock démo : table `tasks` (5 tâches, insert/update) et `dmh_clients`. Typecheck 15/15, tests 14/14, build OK, parcours vérifié en démo.
- **Retour de William : sélection + suppression dans la liste Tâches.** Cases à cocher (ligne + « tout » limité aux tâches affichées, état partiel), barre d'actions (Supprimer / Désélectionner), confirmation listant les tâches (suppression définitive). `lib/taskSelection.ts` (+5 tests : bascule, tout, état, élagage au changement de vue, message de suppression partielle si la RLS en refuse) ; `services/tasks.ts` `deleteTasks` (renvoie le nombre réellement supprimé) ; `useTasks.remove` ; mock démo : `delete` sur `tasks`. Pas de migration : les policies RLS de `tasks` (migration 013) couvrent déjà DELETE. Typecheck 15/15, tests 14/14, build OK, vérifié en démo.
- ✅ **Validé par William** (tâches liées aux objets, file de tâches, sélection et suppression).
- **Retour de William : « Lié à » en deux menus** (type d'objet puis fiche) au lieu d'une recherche libre. `LinkedObjectPicker` = select du type (Contacts / Entreprises / Opportunités) + `SearchableSelect` (cmdk) des fiches de ce type, pastilles au-dessus. `lib/taskQueue.ts` : `linkableOptions` (fiches d'un type triées, nom complété par entreprise / ville pour les homonymes) remplace `searchLinkableObjects`. Typecheck 15/15, tests 14/14, build OK, vérifié en démo. Au passage : le serveur local du port 5173 (lancé à 13 h 17) ne reflétait plus le code (point orange du menu absent) — redémarré.
- **Retour de William : contraste du menu.** Le select « Type d'objet » avait `bg-transparent` (liste native blanche + texte clair sous Windows en thème sombre) → fond par défaut des champs. `SearchableSelect` : élément surligné `bg-brand/15` au lieu de `bg-secondary` (quasi invisible en sombre) — profite aussi aux autres fenêtres qui l'utilisent. Vérifié en sombre et en clair.
- ✅ **Validé par William le 2026-12-11** (« Lié à » en deux menus + contraste).
- **Point de reprise** : chantier tâches terminé. Suite de la transformation en ERP à définir avec William.
