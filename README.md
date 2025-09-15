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
   - **Starter gratuit** + **Premier acheté gratuit**, puis coûts progressifs en Wood (10,30,50,70...)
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

### Fonctionnalités Actuelles

🎮 **Système de Jeu Complet**
- Grille hexagonale 3D avec placement de tuiles adjacentes
- 10 types de tuiles différentes avec progression logique
- Système de ressources dynamique (Wood, Stone, Metal, Gold)
- Production automatique toutes les secondes
- Requirements progressifs pour les structures avancées

🎨 **Interface Moderne**
- **Bordure dynamique** : Couleur de l'écran change selon la carte sélectionnée
- **Cartes stylées** : Design de vraies cartes de jeu avec hover effect
- **Notifications** : Messages informatifs pour chaque action
- **Texte lisible** : Toutes les informations (coûts, requirements) toujours visibles
- Grille 3D avec hauteurs de bâtiments distinctives
- Restriction de caméra (impossible de voir sous la map)

🎯 **Animations & Effets**
- **Animation de victoire** : Les tuiles tombent dans le vide à la fin
- **Animation de reset** : Même effet pour recommencer
- **Hover fluide** : Effet de survol réactif sur les tuiles
- **Reset instantané** : Retour au jeu comme un refresh de page

🔧 **Menu de Triche** (URL avec `#obemortel`)
- 💰 Ressources infinies (99,999,999 de chaque)
- 🏰 Skip vers conditions d'Empire
- 🎉 Déclencher victoire directement
- 💥 Animation de reset forcée

📱 **Responsive Design**
- Support desktop, tablette et mobile
- Contrôles optimisés pour touch
- Interface adaptive selon la taille d'écran
- Cartes lisibles sur tous les devices

🚀 **Optimisations Techniques**
- Hexagones positionnés correctement (face-to-face)
- Système de hover robuste sans bugs
- Position des tuiles optimisée (croissance vers le haut uniquement)
- Notifications positionnées dynamiquement sous les ressources

### Stratégie

1. **Phase Early** : Construisez votre **deuxième Producer Wood gratuit** puis développez vers Stone
2. **Phase Expansion** : Diversifiez avec Metal et Gold producers
3. **Phase Structures** : Construisez des Houses puis Villages, Cities, Castles
4. **Objectif Final** : Maximiser toutes les structures pour débloquer l'Empire gratuit
5. **Pro Tip** : Utilisez `#obemortel` dans l'URL pour le menu de triche !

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
