# Tiles Game

Jeu de stratégie en 3D où vous construisez un empire en plaçant des tuiles hexagonales sur une grille. Le but est de gérer vos ressources pour atteindre la construction d'une tuile Empire.

## Installation

```bash
npm install
npm run dev
```

Le jeu tourne sur `localhost:5173`.

## Comment jouer

Vous commencez avec une tuile productrice de bois. Chaque seconde, vos tuiles génèrent des ressources (bois, pierre, métal, or). Utilisez ces ressources pour acheter d'autres tuiles et progresser jusqu'à construire un empire.

**Types de tuiles :**
- **Producteurs** : génèrent des ressources automatiquement
- **Bâtiments bonus** : augmentent la production (+5% par bâtiment)
- **Structures** : débloquer progressivement (Maison → Village → Cité → Château → Empire)

Les structures ont des quotas maximum. L'Empire ne peut être construit qu'une fois tous les autres quotas atteints.

## Commandes

```bash
npm run dev      # Serveur de développement
npm run build    # Build de production
```

## Stack technique

- React 19
- Three.js + React Three Fiber
- Vite
- Système de coordonnées hexagonales (axial)

## Développement

Le code principal se trouve dans `src/components/Game.jsx`. Les tuiles utilisent des modèles 3D au format GLTF stockés dans `src/assets/models/`.

La sauvegarde se fait automatiquement dans le localStorage pendant le jeu.

Pour tester rapidement, ajoutez `#obemortel` à l'URL pour activer le mode triche.

## Structure du projet

```
src/
  components/     # Composants React (Game, HexGrid, HexTile, UI)
  utils/          # Logique métier (coûts, déblocages, hex math)
  assets/         # Modèles 3D et icônes
```

## License

Projet personnel.