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

## Statut : ✅ Fiche opportunité à 3 zones (refonte « objets ») — validée par William le 2026-12-10

Fiches contact et entreprise : ✅ validées le 2026-12-10.

Vérifié par Claude en mode démo (`/opportunities/deal-1`) : 3 zones,
historique des contacts liés + jalons de l'opportunité, ajout d'une note,
pastilles d'origine. **Pas encore vérifié sur les vraies données.**

### Pré-requis

- CRM local **port 5173** (vraie base) ou https://dmh-stack.vercel.app une
  fois redéployé ; connecté avec `wdm@dmhassocies.com`.
- Une opportunité existante liée à au moins un contact (sinon en créer une de
  test sur Client A, ex. pour Boulangeries Rivière (test)).

### Étapes

1. Opportunités › ouvrir une opportunité.
2. **Zone 1** : nom, montant, statut + étape ; actions rapides ;
   « Informations clés » (Modifier → montant, probabilité, clôture prévue) —
   le **montant pondéré** (C, calculé) suit ; « Pipeline » (changer d'étape) ;
   si gagnée : attribution DMH et commission ; « Indicateurs » (création, âge).
3. **Zone 2** : historique des contacts liés (nom du contact sous chaque
   événement) + « Opportunité créée / gagnée / perdue » ; action Note → la
   note apparaît en tête.
4. **Zone 3** : Entreprise (lien vers sa fiche), Contacts (rôle, statut,
   Retirer, lier un existant avec un rôle, + Nouveau), Tâches (+ Ajouter :
   l'opportunité est pré-remplie), Réunions, listes assignées.

### Résultat attendu vs constaté

| Point | Attendu | Constaté |
|---|---|---|
| Mise en page | 3 zones, comme les fiches contact et entreprise | |
| Propriétés | Montant pondéré = montant × probabilité | |
| Historique | Événements des contacts liés + jalons | |
| Associations | Liens contact/entreprise/tâche fonctionnels | |

### Limite connue

Il n'existe pas de journal des changements d'étape en base : l'historique ne
montre que la création et la clôture de l'opportunité, pas chaque passage
d'étape. À ajouter côté base si besoin (migration à confirmer).
