# Démarrage rapide

Ce guide explique comment préparer votre environnement et lancer le projet localement en quelques commandes.

Prérequis
- Node.js (version 22.19.0 LTS recommandée). Vérifiez avec `node -v`.
- pnpm (installé globalement) pour la racine du monorepo : `npm i -g pnpm` si nécessaire.
- npm (fourni avec Node.js) — utilisé explicitement pour `apps/mobile` dans ce projet.

Étapes d'installation (une seule fois)

1. Depuis la racine du dépôt (ex : `c:\Users\X\AREA\area2`) :

   - Installer les dépendances du monorepo avec pnpm :

     pnpm install

   - Pour lancer le web buildé il faut installer serve en faisant:
     
     npm i -g serve

2. Aller dans le dossier de l'app mobile :

   cd apps/mobile

   - Installer les dépendances de l'app mobile (ici on utilise npm au lieu de pnpm) :

     npm install

Remarques :
- Ce dépôt utilise deux gestionnaires de paquets : `pnpm` à la racine pour le monorepo et `npm` dans `apps/mobile`. C'est volontaire pour aligner avec la configuration d'Expo/monorepo existante.

Lancer les applications (développement)

Vous pouvez lancer les serveurs de développement depuis la racine et depuis `apps/mobile`. Les deux doivent être démarrés pour un flux complet.

1. Depuis la racine du projet :

    ```
    pnpm run build # A faire au moins une fois avant le dev
    pnpm run dev
    ```

   - Cette commande démarre généralement les services définis pour le monorepo (ex : web, server). Vérifiez les scripts `package.json` à la racine pour le détail si nécessaire. Il est important de lancer un build initial avant le dev la première fois afin de générer certains fichiers nécessaires.

2. Dans un autre terminal, depuis `apps/mobile` :

    ```
    npm run dev
    ```

   - Cette commande démarre l'application mobile (Expo). Suivez les logs pour scanner le QR code ou lancer un simulateur.

Commandes utiles

```
- pnpm install    # installer dépendances à la racine
- pnpm run dev    # lancer services au niveau monorepo
- cd apps/mobile && npm install
- cd apps/mobile && npm run dev
- pnpm run format && pnpm run lint
- cd apps/mobile && npm run lint && npm run format
```

Dépannage rapide

- Conflits de dépendances : supprimez `node_modules` et réinstallez depuis la racine puis dans `apps/mobile`.
- Expo ne démarre pas : vérifiez que `npm install` a réussi dans `apps/mobile`, puis relancez `npm run dev`.

---

# TODO: translate this file to English