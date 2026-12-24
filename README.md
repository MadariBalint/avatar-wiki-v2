# Avatar Wiki v2

A fan wiki for James Cameron's Avatar universe: characters, Na'vi, the RDA, flora, fauna, games, vehicles and weapons, with an info box and a written article for every entry.

**Live:** https://avatar-wiki-v2-gamma.vercel.app (moves to https://avatar-wiki.vercel.app at go-live)

This is a rework of the original React + Vite site ([MadariBalint/avatar-wiki](https://github.com/MadariBalint/avatar-wiki)) in Next.js and TypeScript.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) and TypeScript
- Tailwind CSS 4 with the typography plugin
- Static generation: every article and category page is pre-rendered at build time
- `next/image` for images, generated sitemap, robots.txt and per-article Open Graph images
- Zod for validating content, Vitest for tests
- Hosted on Vercel

## How content works

There is no database. All content lives in the repo:

- `content/data/*.json` holds the structured data for each entry (info box fields, images, relations), validated with Zod schemas in `src/lib/schemas.ts`.
- `content/articles/<slug>.md` holds the article text in Markdown.
- Articles link to each other with `[[Wiki Links]]`, resolved against the data at render time. Use `[[Target|label]]` to change the link text.
- Images live in `public/images/<type>/`, as WebP files named after the entry's id (`<id>.webp`, `<id>-face.webp` for characters, `<id>-poster.webp` for franchise items). Any size or shape works:
  - Character cards are filled by the portrait, trimming the edges if needed. If the face ends up off centre, add `"imageFocus": "50% 20%"` (left, top) to the character.
  - All other pictures, and pictures on article pages, are shown whole.
  - Franchise covers are centred in frames of equal height, so titles line up.

Check content health (missing articles, broken references and so on):

```bash
npm run check:content
```

## Scripts

| Command                 | What it does                 |
| ----------------------- | ---------------------------- |
| `npm run dev`           | Dev server on localhost:3000 |
| `npm run build`         | Production build             |
| `npm start`             | Serve the production build   |
| `npm run lint`          | ESLint                       |
| `npm run typecheck`     | TypeScript check             |
| `npm test`              | Unit tests                   |
| `npm run format`        | Prettier                     |
| `npm run check:content` | Content health report        |

## Deployment

`main` is production on Vercel. Every pull request gets its own preview deployment, so changes are checked there before merging.
