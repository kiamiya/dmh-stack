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

## Statut : ✅ Fiche contact à 3 zones (refonte « objets ») — validée par William le 2026-12-10

Vérifié par Claude en mode démo (clair et sombre) : mise en page 3 zones,
pastilles d'origine, filtres de l'historique, ajout d'une note. **Pas encore
vérifié sur les vraies données** (vraie base Supabase).

### Pré-requis

- CRM lancé en local **sur le port 5173** (vraie base) — pas 5174, qui est
  le mode démo sur données fictives. Ou sur https://dmh-stack.vercel.app une
  fois redéployé.
- Connecté avec ton compte `wdm@dmhassocies.com`.

### Étapes

1. Contacts › ouvrir un contact de **Client A** (ex. Paul Rivière, « En séquence »).
2. **Zone 1 · Propriétés** : nom, fonction · entreprise, pastille de statut ;
   actions rapides Note / E-mail / Appel / Tâche / Réunion ; chaque valeur
   porte une pastille M (manuelle), E (enrichie), A (automatique),
   C (calculée) — survol = précision (fournisseur, confiance…).
   « Modifier » ouvre l'édition, « Enregistrer » referme.
3. **Zone 2 · Historique** : « Fiche créée », changements de statut,
   e-mails… filtres Tout / Notes / E-mails / Appels / Réunions / LinkedIn /
   Système. Action rapide **Note** → saisir → « Enregistrer » → la note
   apparaît en tête, signée de ton nom.
4. **Zone 3 · Associations** : entreprise principale avec ville, secteur,
   effectif, score ; Opportunités ; Tâches (« + Ajouter » ouvre la création
   pré-remplie) ; Listes ; liste d'entreprises assignée.
5. Bascule **Portail client** (en-tête) : e-mail et téléphone masqués, plus
   de pastilles d'origine.

### Résultat attendu vs constaté

| Point | Attendu | Constaté |
|---|---|---|
| Mise en page | 3 colonnes sur grand écran, 2 puis 1 sur écran plus étroit | |
| Origines | Pastilles cohérentes avec la provenance réelle | |
| Historique | Événements réels du contact, note ajoutée signée | |
| Associations | Entreprise, opportunités, tâches du contact | |
| Portail client | Coordonnées masquées | |
