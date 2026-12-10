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

## Statut : ✅ Tâches liées aux objets + file de tâches + suppression — validé par William le 2026-12-10

Menu latéral par objets : ✅ validé le 2026-12-10.

Changement (maquette validée le 2026-12-10) :
- **Création / modification d'une tâche** : les trois listes « Contact /
  Entreprise / Opportunité liés » sont remplacées par un seul champ
  **« Lié à »** qui cherche dans les trois (accents ignorés). Un lien par type
  au plus (c'est le modèle de la base) : choisir un deuxième contact remplace
  le premier. Depuis une fiche, le champ est pré-rempli.
- **Page Tâches** : le bouton « Dépiler » devient **« ▶ Démarrer la file · n »** ;
  un **clic sur le titre** d'une tâche lance la file à partir de cette tâche
  (le bouton « Modifier » à côté ouvre la fenêtre de modification ; une tâche
  terminée s'ouvre directement en modification). La colonne « Lié à » affiche
  le type (Contact / Entreprise / Opportunité) et « +1 » s'il y a d'autres liens.
- **Bandeau de file** en haut de la page, qui reste visible au défilement :
  Tâche n / N, vue d'origine, titre, échéance (« En retard · échéance hier »…),
  type, priorité, fiches liées, description ; Précédente / Replanifier
  (Demain, Dans 3 jours, Lundi prochain) / **Terminer et suivante** /
  Suivante ; « À suivre » ; Quitter la file. Chaque pas ouvre la fiche liée
  (opportunité, sinon contact, sinon entreprise) ; une tâche liée à rien
  s'affiche avec le bandeau au-dessus de la page Tâches. La file survit à un
  rechargement de page (même onglet).

- **Retour de William (même jour) — sélection et suppression** : une case à
  cocher par tâche dans la liste (et une case « tout » dans l'en-tête, qui ne
  coche que les tâches affichées par la vue/les filtres) ; dès qu'une tâche est
  cochée, une barre « n tâches sélectionnées · Supprimer · Désélectionner »
  apparaît ; « Supprimer » ouvre une confirmation qui liste les tâches et
  prévient que la suppression est définitive. Changer de vue retire de la
  sélection les tâches qui ne sont plus affichées.

Vérifié par Claude en mode démo (5 tâches de démo ajoutées au mock) : file
démarrée, tâche sans lien → page Tâches, Suivante → fiche contact, Terminer →
fiche opportunité (2 / 4, compteur du menu mis à jour), Replanifier → tâche
suivante, Quitter → bandeau retiré ; 2 tâches cochées (case d'en-tête
partielle), confirmation, « 2 tâches supprimées. », 3 restantes.

### Étapes (port 5173, vraie base)

1. Tâches › **+ Tâche** : dans « Lié à », taper le début d'un nom d'entreprise
   → résultats groupés Entreprises / Contacts / Opportunités. Choisir une
   opportunité puis un contact : deux pastilles. Créer la tâche.
2. Depuis une fiche contact, action rapide **Tâche** : « Lié à » déjà rempli.
3. Page Tâches, vue **En retard** : la colonne « Lié à » montre le type de fiche.
4. **▶ Démarrer la file** : la fiche liée à la 1re tâche s'ouvre avec le bandeau
   (« Tâche 1 / n », « Vue : En retard »).
5. **Suivante ›** puis **‹ Précédente** : on passe de fiche en fiche.
6. **Replanifier ▾ › Demain** : l'échéance change, la tâche suivante s'ouvre.
7. **✓ Terminer et suivante** : la tâche passe « Terminée », la suivante s'ouvre,
   le total baisse d'un.
8. Pendant la file, ouvrir une autre page par le menu : le bandeau reste, avec
   « ↩ Revenir à la fiche de la tâche ». Recharger la page : la file est toujours là.
9. **Quitter la file ✕** : le bandeau disparaît.
10. Page Tâches : cliquer sur le titre d'une tâche du milieu de la liste → la
    file démarre à cette tâche.
11. **Sélection** : créer 2 tâches de test, les cocher → barre « 2 tâches
    sélectionnées ». Cocher la case d'en-tête → toutes les tâches affichées.
    Changer d'onglet de vue → seules les tâches encore affichées restent cochées.
12. **Supprimer** : décocher tout, recocher les 2 tâches de test, « Supprimer »
    → la confirmation liste leurs titres ; « Supprimer définitivement » →
    message « 2 tâches supprimées. », elles disparaissent de la liste.

### Résultat attendu vs constaté

| Étape | Attendu | Constaté |
|---|---|---|
| 1-2 | Champ « Lié à » unique, pré-rempli depuis une fiche | |
| 3 | Type de fiche visible dans la liste | |
| 4-7 | La file ouvre les bonnes fiches, Terminer/Replanifier enregistrent | |
| 8-10 | Bandeau persistant, Quitter, démarrage depuis une tâche | |
| 11-12 | Sélection limitée aux tâches affichées, suppression confirmée | |
