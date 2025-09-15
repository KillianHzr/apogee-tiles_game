# Tiles Game - 3D Hexagonal Strategy Game

Un jeu de stratégie en 3D utilisant Three.js avec des tuiles hexagonales et un système de ressources.

## Installation et Démarrage

```bash
npm install
npm run dev
```

Le jeu sera disponible sur `http://localhost:5173/`

## Comment Jouer

### Objectif
Construire votre empire en plaçant stratégiquement différents types de tuiles sur une grille hexagonale 3D.

### Règles de Base

1. **Placement des tuiles** : Les tuiles ne peuvent être placées que sur des cases vides adjacentes à une tuile existante
2. **Ressources** : Collectez Wood, Stone, Metal et Gold pour construire
3. **Production** : Les Producer tiles génèrent automatiquement des ressources **toutes les secondes**
4. **Quotas** :
   - Producteurs : **Illimités** (construisez autant que vous voulez)
   - Structures : **Limités** (Houses: 50, Villages: 25, Cities: 10, Castles: 5, Empire: 1)
5. **Requirements Progressifs** : Plus vous construisez de structures avancées, plus il faut de structures précédentes

### Contrôles

- **Desktop** : Clic gauche pour tourner, molette pour zoomer, clic droit pour déplacer
- **Mobile/Tablette** : Touch pour tourner, pinch pour zoomer, deux doigts pour déplacer
- **Cartes** : Hover sur desktop, touch sur mobile pour voir les détails
- **Placement** : Clic/touch sur une case vide adjacente

### Types de Tuiles

#### Producteurs (Illimités)
1. **Terrain** (Vierge) - Coût : 0 - **Illimité**
2. **Producer Wood** 🌳 - Produit +1 Wood/s - **Illimité**
   - Premier gratuit, puis coûts progressifs en Wood (10,30,50,70...)
3. **Producer Stone** 🪨 - Produit +1 Stone/s - **Illimité**
   - Coût : 30 Wood + coûts progressifs en Stone (10,30,50,70...)
4. **Producer Metal** ⚙️ - Produit +1 Metal/s - **Illimité**
   - Coût : 100 Wood + 50 Stone + coûts progressifs en Metal (10,20,30,40...)
   - Débloqué avec 200+ Wood
5. **Producer Gold** 🪙 - Produit +1 Gold/s - **Illimité**
   - Coût : 100 Wood + 100 Stone + 80 Metal + coûts progressifs en Gold (10,20,30,40...)
   - Débloqué avec 100+ Metal ET 200+ Stone

#### Structures (Limités avec Requirements Progressifs)
6. **House** 🏠 - Coût : 50 Wood + 20 Stone - **Max : 50**
   - Débloqué avec 50+ Wood
7. **Village** 🏘️ - Coût : 150 Wood + 100 Stone - **Max : 25**
   - Requirements progressifs : 1er village = 10 Houses, 13e village = 50 Houses
8. **City** 🏙️ - Coût : 500 Wood + 300 Stone + 200 Metal - **Max : 10**
   - Requirements progressifs : 1ère ville = 5 Villages, 5e ville = 25 Villages
9. **Castle** 🏰 - Coût : 800 Wood + 600 Stone + 400 Metal + 100 Gold - **Max : 5**
   - Requirements progressifs : 1er château = 2 Villes, 3e château = 10 Villes
10. **Empire** 👑 - **GRATUIT** - **Max : 1**
    - Débloqué uniquement quand toutes les structures sont à leur maximum

### Interface

- **Ressources** : Affichées en haut de l'écran avec compteurs dynamiques
- **Cartes** : En bas, survolez pour voir les détails, coûts et requirements
  - Animation fluide vers le haut sans déplacer les autres cartes
  - Affichage des requirements progressifs pour les structures
- **Grille 3D** : Cliquez pour placer, utilisez la souris pour naviguer
  - Zone de détection agrandie pour une interaction plus fluide
  - Hauteurs variables pour distinguer les types de bâtiments
- **Reset** : Bouton pour recommencer

### Améliorations Récentes

🔧 **Système de Requirements Progressifs**
- Les Villages, Villes et Châteaux ont des requirements qui augmentent progressivement
- Plus équilibré : commence à 20% du max précédent, monte jusqu'à 100%

🎨 **Interface Améliorée**
- Cartes hover sans déplacer les autres cartes (positionnement absolu)
- Affichage des requirements en temps réel dans les cartes
- Producteurs maintenant illimités, seules les structures ont des quotas

🏗️ **Visuels 3D Améliorés**
- Hauteurs de bâtiments plus distinctes (Producers: 1.2, Houses: 2.0, Villages: 3.0, Cities: 4.5, Castles: 6.0, Empire: 8.0)
- Zone de détection invisible plus large pour une interaction plus fluide
- Animation de hover plus douce

⚡ **Production Accélérée**
- Production maintenant toutes les **secondes** au lieu de 10 secondes
- Affichage en temps réel des ressources par seconde (+X/s)
- Rythme de jeu plus dynamique

🐛 **Corrections de Bugs**
- Fix du bug de hover qui disparaissait entre les tuiles
- Interaction de clic plus fiable même sans effet de hover visible

📱 **Interface Responsive Complète**
- **Mobile** : Cartes adaptatives, noms de ressources abrégés, touch controls optimisés
- **Tablette** : Interface équilibrée entre mobile et desktop
- **Desktop** : Expérience complète avec tous les détails
- Support des touches et gestures tactiles
- Viewport optimisé pour tous les écrans
- Cartes avec scroll horizontal sur mobile
- Contrôles 3D optimisés pour touch (rotate + pinch to zoom)

### Stratégie

1. Commencez par construire des Producer Wood pour générer des ressources
2. Développez vers Stone puis Metal et Gold
3. Construisez des structures pour débloquer les suivantes
4. Objectif ultime : Atteindre l'Empire en maximisant tous les types

## Technologies

- **Vite** : Build tool
- **React** : Framework UI
- **Three.js** : Rendu 3D
- **@react-three/fiber** : React bindings pour Three.js
- **@react-three/drei** : Helpers Three.js

## Architecture

```
src/
├── components/
│   ├── Game.jsx           # Composant principal
│   ├── HexGrid.jsx        # Grille hexagonale
│   ├── HexTile.jsx        # Tuile individuelle 3D
│   ├── ResourceDisplay.jsx # Affichage ressources
│   └── TileCards.jsx      # Cartes de sélection
└── utils/
    ├── gameConstants.js   # Constantes du jeu
    ├── hexUtils.js        # Utilitaires hexagonaux
    ├── costCalculations.js # Calculs de coûts
    └── unlockConditions.js # Conditions de déblocage
```
