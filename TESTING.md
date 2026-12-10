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

## Statut : ✅ Accès aux nouvelles fiches depuis la liste Prospects — validé par William le 2026-12-10

Journal des étapes d'opportunité : ✅ validé le 2026-12-10 (migration 060 en production).

Constat de William : un clic sur un contact dans Prospects ouvrait encore
l'ancien panneau latéral, et le menu n'a pas d'entrée « Contacts ». Corrigé :
un clic sur un contact (vue liste ou Kanban) ouvre la fiche contact à 3
zones ; repli sur l'ancien panneau seulement pour un prospect sans contact.
Fils d'Ariane : « Prospects » (fiche contact) et « Prospects › Entreprises »
(fiche entreprise) ramènent à la liste. Vérifié par Claude en mode démo.

### Étapes (port 5173, vraie base)

1. Prospects › onglet Contacts › cliquer sur Julien Fontaine → fiche contact à
   3 zones (plus le panneau latéral).
2. Fil d'Ariane « Prospects » → retour à la liste.
3. Même chose en vue Kanban.
4. Onglet Entreprises › une entreprise › fil d'Ariane → retour sur l'onglet
   Entreprises.

### Pas modifié

Tableau de bord (top scores, activité, stagnants) et recherche rapide ouvrent
encore l'ancien panneau prospect : ils n'ont que l'identifiant du prospect et
affichent l'entreprise. À reprendre si tu veux un comportement uniforme.

| Point | Attendu | Constaté |
|---|---|---|
| Clic contact (liste) | Fiche contact 3 zones | |
| Clic contact (Kanban) | Fiche contact 3 zones | |
| Fils d'Ariane | Retour à Prospects | |
