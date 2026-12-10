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

## Statut : ✅ Tableau de bord et recherche rapide ouvrent les fiches à 3 zones — validé par William le 2026-12-10

Accès aux fiches depuis la liste Prospects : ✅ validé le 2026-12-10.

Vérifié par Claude en mode démo : onglets « Scores & Deals » et « Activité »
du tableau de bord → fiche entreprise ; recherche rapide › un prospect →
« Voir la fiche contact » / « Voir la fiche entreprise ». Plus aucun lien de
l'application ne mène à l'ancien panneau prospect (sauf prospect sans contact
ni entreprise).

### Étapes (port 5173, vraie base)

1. Tableau de bord › onglet « Scores & Deals » › cliquer sur une entreprise
   du top prospects → fiche entreprise à 3 zones.
2. Onglet « Activité » › cliquer sur une entreprise → fiche entreprise.
3. Prospects stagnants (s'il y en a) → fiche entreprise.
4. Recherche rapide (en haut) › taper un nom › choisir le résultat dans
   « Prospects » › « Voir la fiche contact » puis, en recommençant, « Voir la
   fiche entreprise ».

| Point | Attendu | Constaté |
|---|---|---|
| Tableau de bord | Fiche entreprise à 3 zones | |
| Recherche rapide | Fiche contact ou entreprise au choix | |
