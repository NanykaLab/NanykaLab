# NanykaLab website

Astro and GSAP. The opening is made from the games' own art: film from Hearthold's trailer, Saigon Cart Clash sprites, and Island Tycoon filmed in-game without its menus.

```bash
npm install
npm run dev      # local preview
npm run build    # static site in dist/
npm run check    # types
```

| Where | What |
| --- | --- |
| `src/data/games.ts` | **The list of games.** Add one here and it appears under "What will you play?" |
| `src/pages/index.astro` | Page structure, and the three games of the opening |
| `src/styles/global.css` | Colours, type and layout |
| `src/scripts/opening.ts` | The slanted panels and what happens at each point of the scroll |
| `src/scripts/market.ts` | The Saigon Cart Clash fight, drawn from `src/assets/scenes/market-sprites.webp` |
| `src/assets/scenes/` | Pictures and logos of the opening |
| `src/components/Card.astro` | Each game's card: its background and the characters that step out of the frame |
| `src/components/Buttons.astro` | The buttons. Each game's colours are under "Buttons" in `global.css` |
| `public/media/` | The two films. Keep them at 60 fps: a slower film makes Chrome slow the whole page to match |

Visitors who prefer reduced motion get a still page with the same words and pictures.

## Saigon Cart Clash on this site

`/play/saigon-cart-clash/` serves the game from its own Vercel project, so updates to the game appear here by themselves.
`vercel.json` does this on the live site and `astro.config.mjs` does it in local preview; keep the two in step.
`/api/room` belongs to the game's online rooms: do not use that address for anything else.
