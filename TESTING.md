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

## Statut : ✅ Menu latéral par objets (Contacts, Entreprises) — validé par William le 2026-12-10

Tableau de bord et recherche rapide : ✅ validés le 2026-12-10.

Changement : dans « Prospection », l'entrée « Prospects » est remplacée par
**Contacts** et **Entreprises**, qui ouvrent l'onglet correspondant de l'écran
unifié. L'entrée reste en surbrillance sur les fiches de son objet (fiche
contact → Contacts, fiche entreprise → Entreprises, fiche opportunité →
Opportunités). Vérifié par Claude en mode démo.

### Étapes (port 5173, vraie base)

1. Menu › Contacts → liste, onglet Contacts ; Contacts en surbrillance.
2. Menu › Entreprises → même écran, onglet Entreprises ; Entreprises en
   surbrillance.
3. Ouvrir une fiche contact, puis une fiche entreprise, puis une opportunité :
   l'entrée correspondante reste en surbrillance.
4. Les compteurs à droite des entrées correspondent au nombre de contacts et
   d'entreprises.

| Point | Attendu | Constaté |
|---|---|---|
| Contacts / Entreprises | Bon onglet ouvert | |
| Surbrillance | Suit l'objet de la fiche ouverte | |
| Compteurs | Cohérents avec les listes | |
