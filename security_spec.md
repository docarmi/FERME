# Spécification de sécurité Firestore (Phase 0 TDD)

## Invariants de données
1. Un utilisateur authentifié et vérifié (`request.auth.token.email_verified == true`) ne peut lire, créer, modifier ou supprimer que ses propres sous-collections sous `/users/{userId}/...` où `request.auth.uid == userId`.
2. Aucune écriture de champs fantômes (shadow fields) n'est autorisée (`keys().hasOnly(...)` et `affectedKeys().hasOnly(...)`).
3. Les champs `ownerId` et `createdAt` sont immuables après création, et les horodatages utilisent strictement `request.time`.
4. Tous les identifiants de documents doivent correspondre à `^[a-zA-Z0-9_\-]+$` et avoir une longueur maximale de 128 caractères.

## Payloads malveillants testés ("Dirty Dozen")
1. Création dans `/users/autreUid/dairyFarms/f1` par un autre utilisateur -> `PERMISSION_DENIED`.
2. Création avec `email_verified: false` -> `PERMISSION_DENIED`.
3. Création d'un `dairyFarm` avec un `ownerId` différent de `request.auth.uid` -> `PERMISSION_DENIED`.
4. Création avec un champ fantôme `isAdmin: true` -> `PERMISSION_DENIED`.
5. Création avec un `farmId` contenant `/` ou > 128 caractères -> `PERMISSION_DENIED`.
6. Création avec `createdAt` falsifié côté client au lieu de `request.time` -> `PERMISSION_DENIED`.
7. Mise à jour tentant de modifier `ownerId` ou `createdAt` -> `PERMISSION_DENIED`.
8. Mise à jour avec `cowsMilking: -10` ou `cowsMilking: "cinquante"` -> `PERMISSION_DENIED`.
9. Mise à jour avec un champ `notes` > 500 caractères -> `PERMISSION_DENIED`.
10. Lecture (`list`) sur `/users/autreUid/swineFarms` -> `PERMISSION_DENIED`.
11. Lecture ou écriture sur une collection non déclarée `/admin/secrets` -> `PERMISSION_DENIED`.
12. Création d'un `queryLog` avec `question` vide ou > 500 caractères -> `PERMISSION_DENIED`.
