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

## Statut : ✅ Fiche entreprise sur les briques communes (refonte « objets ») — validée par William le 2026-12-10

Fiche contact à 3 zones : ✅ validée le 2026-12-10.

Vérifié par Claude en mode démo : 3 zones, historique avec le contact
concerné sous chaque événement, pastilles d'origine, dialogue « Personnaliser
la fiche » toujours fonctionnel. **Pas encore vérifié sur les vraies données.**

### Pré-requis

- CRM local **port 5173** (vraie base) ou https://dmh-stack.vercel.app une
  fois redéployé ; connecté avec `wdm@dmhassocies.com`.

### Étapes

1. Entreprises › ouvrir une entreprise de **Client A** (ex. Boulangeries
   Rivière (test)).
2. **Zone 1** : nom, secteur · ville, score IA, statut ; actions rapides ;
   « Informations clés » (Modifier → nom, ville, site web) et « Données
   légales et score » (bouton Enrichir = appel Pappers réel, à éviter sur les
   entreprises fictives) avec pastilles d'origine.
3. **Zone 2** : historique de tous les contacts de l'entreprise, nom du
   contact sous chaque événement ; filtres ; action Note → la note apparaît.
4. **Zone 3** : Contacts (avec leur statut), Opportunités, Groupe (maison
   mère / filiales), Tâches (+ Ajouter), Liste de contacts assignée, Réunions.
5. **Personnaliser la fiche** : masquer un bloc, enregistrer → il disparaît
   pour toutes les fiches entreprise de ce client ; « Rétablir » le remet.

### Résultat attendu vs constaté

| Point | Attendu | Constaté |
|---|---|---|
| Mise en page | 3 zones, comme la fiche contact | |
| Historique | Événements des contacts, nom du contact affiché | |
| Origines | Pappers en « E », saisie à la main en « M » | |
| Personnalisation | Blocs masqués/déplacés respectés | |
