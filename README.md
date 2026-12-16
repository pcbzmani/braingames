# Brain Games

A progressive web app (PWA) featuring **500 deterministic brain-training puzzle levels** across six cognitive game modes, three difficulty zones, star ratings, milestone rewards, and Web Audio sound effects.

**Live App:** https://pcbzmani.github.io/braingames/

## The 6 Brain Games

| Game | Description |
| --- | --- |
| **Memory Match** | Memorize a brief preview of emoji cards and match all pairs before time runs out. Scales from 4 to 12 pairs. |
| **Number Sequence** | Identify the underlying rule — arithmetic, geometric, Fibonacci, perfect squares, primes, or alternating — and fill in the missing terms. |
| **Math Challenge** | Rapid-fire multiple-choice arithmetic (`+`, `-`, `×`, `÷`, and mixed) with balanced near-miss distractors. |
| **Word Scramble** | Unscramble words across five themed categories (animals, countries, science, sports, food) with optional first-letter hints. |
| **Visual Pattern** | Deduce row, column, and diagonal shape/color/size rules in 3×3 and 4×4 grids to pick the missing tile. |
| **Logic Deduction** | Solve uniquely deducible grid-style logic clues without guesswork to determine which attribute belongs to the target person. |

## Difficulty Zones

- **Easy (Levels 1–150):** Untimed warm-up puzzles to learn every mechanic.
- **Medium (Levels 151–350):** 90-second timer with larger boards, deeper sequences, and multi-entity deduction.
- **Hard (Levels 351–500):** 60-second time pressure with maximum complexity across all six modes.

Progress (stars, unlocked level, best times) and sound mute preferences persist locally in `localStorage`.

## Tech Stack

- **React 18** + **TypeScript 5**
- **Vite 5** + **vite-plugin-pwa** (Workbox service worker & installable Web App Manifest)
- **Tailwind CSS 3**
- **Web Audio API** (zero-asset synthesized sound effects with persistent mute toggle)
- **ESLint** + **@typescript-eslint**

## Local Development

```bash
npm install
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run type-check` | Run TypeScript compiler type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across all `.ts`/`.tsx` files with zero warnings allowed |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

## Deployment (GitHub Pages)

Pushing to `main` triggers `.github/workflows/deploy.yml`, which type-checks, builds with `GITHUB_ACTIONS=true` (setting the Vite base path to `/braingames/`), and deploys `dist/` to GitHub Pages.

To test the GitHub Pages base-path build locally:

```bash
GITHUB_ACTIONS=true npm run build
```

---

Built by [Manikandan Muthiah](https://manikandanmuthiah.com/)
