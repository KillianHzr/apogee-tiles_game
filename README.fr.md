<p>
<a href="https://apogee.killianherzer.com">
  <picture>
    <source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="docs/banner-still-phone.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/banner-still.webp">
    <source media="(max-width: 600px)" srcset="docs/banner-phone.webp">
    <img src="docs/banner.webp" width="100%" alt="Apogée en grandes lettres. Devant elles, des tuiles hexagonales montent une à une et forment une montagne de villages et de forêts, avec un château au sommet.">
  </picture>
</a>
</p>

**Un jeu de stratégie dans le navigateur. Pose des tuiles hexagonales, fais tourner l'économie, transforme un coin de forêt en empire.**

**[Jouer](https://apogee.killianherzer.com)**, sans rien installer. [English](README.md) · Français

## Ta première tuile donne du bois

Un bois par seconde. Le bois achète d'autres tuiles, les tuiles apportent la pierre, le métal et l'or, et tout cela paie les murs, les marchés et les églises. Ton empire est une longue chaîne où chaque chose paie la suivante.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/game-night.webp">
    <img src="docs/game-day.webp" width="100%" alt="Le jeu : une île ronde de tuiles hexagonales avec des maisons, des forêts et des mines autour d'un château, les quatre ressources en haut, les cartes à poser en bas">
  </picture>
</p>

Le jeu suit le thème de ton système : le jour en mode clair, la nuit en mode sombre.

| Étape | Combien tu peux en poser |
|:--|:--|
| Maison | 50 |
| Village | 25 |
| Cité | 10 |
| Château | 5 |
| **Empire** | **1**, quand toutes les autres étapes sont pleines. Il ne coûte rien. |

Scieries, carrières et forges ajoutent chacune 5 % à la ressource qu'elles travaillent. Un chat déguisé en banane, qui s'appelle aussi Killian, explique le reste.

## Lancer le jeu

```bash
npm install
npm run dev
```

Le jeu s'ouvre sur `localhost:5173` et se sauvegarde tout seul dans le navigateur. Ajoute `#obemortel` à l'adresse pour commencer riche.

## Sous les tuiles

- **La grille** est en coordonnées axiales : trouver un voisin est une simple addition (`src/utils/hexUtils.js`).
- **La scène** est en React Three Fiber : chaque tuile est un composant, son modèle est chargé une fois puis cloné.
- **Les routes** choisissent leur forme d'après les tuiles voisines.
- **Technique** : React 19, Three.js, React Three Fiber, Vite.

## Crédits

Les bâtiments, les arbres et les tuiles viennent du [KayKit Medieval Hexagon Pack](https://kaylousberg.itch.io/kaykit-medieval-hexagon) de Kay Lousberg. Le chat banane est un modèle de damn2605. Le reste est de [Killian Herzer](https://killianherzer.com).
