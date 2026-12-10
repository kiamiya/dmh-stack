# Test fonctionnel en attente de validation

> Ce fichier décrit **uniquement le test fonctionnel courant**. Il est réécrit
> (pas complété) à chaque nouvelle fonctionnalité nécessitant une validation
> humaine — l'historique des tests déjà validés vit dans le "Journal des
> sessions" de `PROGRESS.md`, pas ici.
>
> Règle : je n'enchaîne pas sur la tâche suivante tant que le test ci-dessous
> n'est pas validé par toi (ou explicitement passé si tu préfères avancer
> sans attendre).
>
> Toujours ouvert depuis le test précédent : le vrai envoi d'une invitation
> équipe (création de compte DMH) — voir `PROGRESS.md`, 2026-10-16.

## Statut : ✅ Journal des étapes d'opportunité — migration 060 appliquée, validé par William le 2026-12-10

Fiches contact, entreprise et opportunité : ✅ validées le 2026-12-10.

Vérifié par Claude en mode démo (`/opportunities/deal-1`) : les passages
d'étape apparaissent dans l'historique (« Étape initiale : … », « Étape :
A → B ») avec leur auteur ; une date sans heure (gagnée/perdue) s'affiche
sans heure. **Migration 060 appliquée sur Supabase le 2026-12-10** (accord
de William) : seule migration en attente ; vérifié en base : trigger
`deal_stage_change` actif, RLS activée, 3 policies, table vide.

### Pré-requis

1. Migration 060 appliquée (✅ fait).
2. CRM local **port 5173** (vraie base), connecté avec `wdm@dmhassocies.com`.

### Étapes

1. Ouvrir une opportunité de **Client A** (en créer une de test si besoin).
2. Zone 1 › Pipeline : changer l'étape.
3. Zone 2 : un événement « Étape : ancienne → nouvelle » apparaît en tête,
   avec « William … » comme origine.
4. Changer encore d'étape → un 2e événement.

### Résultat attendu vs constaté

| Point | Attendu | Constaté |
|---|---|---|
| Changement d'étape | Événement « Étape : A → B » immédiat | |
| Origine | Ton nom (changement manuel) | |
| Opportunités existantes | Pas d'historique d'étape antérieur à la migration (normal) | |
