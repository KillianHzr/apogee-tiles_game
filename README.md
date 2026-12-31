<p>
<a href="https://apogee.killianherzer.com">
  <picture>
    <source media="(max-width: 600px) and (prefers-reduced-motion: reduce)" srcset="docs/banner-still-phone.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/banner-still.webp">
    <source media="(max-width: 600px)" srcset="docs/banner-phone.webp">
    <img src="docs/banner.webp" width="100%" alt="Apogée in big letters. In front of them, hexagonal tiles rise one by one into a mountain of villages and forests, with a castle at the top.">
  </picture>
</a>
</p>

**A strategy game in the browser. Lay hexagonal tiles, run the economy, turn one patch of forest into an empire.**

**[Play it](https://apogee.killianherzer.com)**, nothing to install. English · [Français](README.fr.md)

## Your first tile makes wood

One wood per second. Wood buys more tiles, tiles bring stone, metal and gold, and those pay for walls, markets and churches. Your empire is one long chain of things that pay for the next one.

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/game-night.webp">
    <img src="docs/game-day.webp" width="100%" alt="The game: a round island of hexagonal tiles with houses, forests and mines around a castle, the four resources at the top, the cards to place at the bottom">
  </picture>
</p>

The game follows the theme of your system: day in light mode, night in dark mode.

| Step | How many you can lay |
|:--|:--|
| House | 50 |
| Village | 25 |
| City | 10 |
| Castle | 5 |
| **Empire** | **1**, once every other step is full. It costs nothing. |

Sawmills, quarries and forges each add 5% to the resource they work with. A cat in a banana costume, also named Killian, explains the rest.

## Run it

```bash
npm install
npm run dev
```

The game opens on `localhost:5173` and saves itself in the browser as you play. Add `#obemortel` to the address if you would rather start rich.

## Under the tiles

- **The grid** uses axial coordinates, so finding a neighbor is a simple addition (`src/utils/hexUtils.js`).
- **The scene** is React Three Fiber: each tile is a component, its model is loaded once and cloned.
- **Roads** pick their own shape from the tiles around them.
- **Stack**: React 19, Three.js, React Three Fiber, Vite.

## Credits

Buildings, trees and tiles come from the [KayKit Medieval Hexagon Pack](https://kaylousberg.itch.io/kaykit-medieval-hexagon) by Kay Lousberg. The banana cat is a model by damn2605. Everything else is by [Killian Herzer](https://killianherzer.com).
