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

## Statut : ✅ Champ « Lié à » en deux menus (+ contraste) — validé par William le 2026-12-11

Tâches liées aux objets, file de tâches, sélection et suppression : ✅ validés
le 2026-12-10.

Changement (demande de William) : dans la création et la modification d'une
tâche, « Lié à » n'est plus un champ de recherche libre mais **deux menus** :
1. le **type d'objet** : Contacts, Entreprises ou Opportunités ;
2. la **fiche** de ce type, dans une liste triée par nom, avec une recherche
   en haut de la liste. Le nom est complété pour distinguer les homonymes
   (contact → son entreprise, entreprise → sa ville, opportunité → son
   entreprise).

Chaque fiche choisie s'ajoute en pastille au-dessus (✕ pour la retirer). On
peut lier un contact, une entreprise et une opportunité à la même tâche ;
choisir un deuxième contact remplace le premier. Depuis une fiche, les
pastilles sont déjà remplies.

**Correctif contraste (retour de William)** : le menu « Type d'objet » avait
un fond transparent ; sous Windows sa liste s'ouvrait sur fond blanc avec un
texte clair (illisible en thème sombre). Il a maintenant le même fond que les
autres menus. L'élément surligné dans les listes avec recherche (fiches,
mais aussi les autres fenêtres qui utilisent cette liste) est désormais
teinté corail au lieu d'un gris presque invisible en thème sombre. Vérifié en
thème sombre et clair.

Vérifié par Claude en mode démo : Contacts → liste des 4 contacts avec leur
entreprise ; choix de Marc Petit, puis Opportunités → choix d'une opportunité :
deux pastilles.

### Étapes (port 5173, vraie base)

1. Tâches › **+ Tâche** › « Lié à » : le 2e menu est grisé tant que le type
   n'est pas choisi.
2. Choisir **Contacts**, ouvrir le 2e menu, taper quelques lettres d'un nom →
   la liste se filtre ; choisir le contact → pastille « Contact · … ».
3. Choisir **Opportunités** puis une opportunité → seconde pastille.
4. Choisir **Contacts** et un autre contact → la pastille contact est remplacée.
5. Créer la tâche → la colonne « Lié à » de la liste montre le lien.
6. **Modifier** cette tâche → les pastilles sont présentes ; ✕ en retire une.
7. Depuis une fiche contact, action rapide **Tâche** → pastille du contact déjà là.

### Résultat attendu vs constaté

| Étape | Attendu | Constaté |
|---|---|---|
| 1-4 | Type puis fiche, pastilles, remplacement par type | |
| 5-7 | Lien enregistré, modifiable, pré-rempli depuis une fiche | |
