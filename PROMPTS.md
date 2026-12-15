# Avatar Wiki v2: prompts

Small, self-contained prompts to give an AI one at a time. The numbers match [CHECKLIST.md](CHECKLIST.md).

## How to use this file

- **One thread per phase.** Start the thread with the phase's "Kick-off" prompt, then paste the prompts one by one. Wait for each to finish before sending the next.
- **One PR per phase.** The kick-off prompt asks for a branch `phase-N-<name>`. Every prompt commits to it, and the last one opens the PR.
- **Pick the model per phase** from the table below, and switch inside the thread only where a prompt says so.
- Every prompt assumes the repo is `~/Documents/avatar-wiki-v2` and the old site is `~/Documents/avatar-wiki` (read-only reference).

## Which model, and why

| Model | Effort | Use it for | Cost |
|---|---|---|---|
| **Haiku 5.5** | low | Copying files, config, scripts, small edits with an obvious answer | 💲 |
| **Sonnet 5.5** | medium | Most of the work: porting components, pages, styling, routing | 💲💲 |
| **Opus 5.5** | high | Design decisions that later work builds on: data model, schemas, tricky bugs | 💲💲💲 |

Rule of thumb: start with the cheaper model. Move up only if it gets stuck twice on the same thing.

| Phase | Default model | Switch for |
|---|---|---|
| 1 Scaffold | Haiku 5.5, low | none |
| 2 Content layer | Sonnet 5.5, medium | **2.2–2.3 on Opus 5.5, high** (the types everything else uses) |
| 3 Article pages | Sonnet 5.5, medium | none |
| 4 Home, categories, search | Sonnet 5.5, medium | none |
| 5 Polish | Sonnet 5.5, medium | 5.5 README on Haiku 5.5, low |
| 6 Go live | Haiku 5.5, low | none (it's mostly your clicks) |

Tips that keep token use low:

- Point at exact files ("port `src/components/FaunaInfoBox.jsx`") instead of "look around the old repo".
- Don't paste big files into the chat. The AI can read them from disk.
- Start a fresh thread per phase (as planned), so old context isn't re-sent each time.

---

## Phase 1: Scaffold and preview deployments

**Model: Haiku 5.5, low effort**

### Kick-off
```
We're starting Phase 1 of the Avatar Wiki v2 migration (see CHECKLIST.md and PROMPTS.md in ~/Documents/avatar-wiki-v2).
Create a branch phase-1-scaffold from main. Commit after each prompt I send. Don't open a PR until I say so.
```

### 1.1 Scaffold
```
In ~/Documents/avatar-wiki-v2, scaffold a Next.js app with the latest create-next-app: TypeScript, Tailwind CSS, ESLint, App Router, src/ directory, import alias @/*, npm. Keep the existing README.md, CHECKLIST.md, PROMPTS.md and .gitignore (merge .gitignore entries). Turn on "strict": true in tsconfig. Run npm run build to confirm it works, then commit.
```

### 1.2 Prettier and scripts
```
Add Prettier with prettier-plugin-tailwindcss (copy the settings from ~/Documents/avatar-wiki/.prettierrc). Add package.json scripts: "format", "format:check", "typecheck" (tsc --noEmit). Make sure lint, typecheck and build all pass, then commit.
```

### 1.3 CI check
```
Add .github/workflows/ci.yml that runs on pull requests and on pushes to main: Node LTS, npm ci, npm run lint, npm run typecheck, npm run build. Commit, push the branch, and open a PR "Phase 1: Next.js scaffold" to main. Assign it to me.
```

---

## Phase 2: Content layer

**Model: Sonnet 5.5, medium effort. Switch to Opus 5.5, high for 2.2 and 2.3.**

### Kick-off
```
Phase 2 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-2-content from main. Commit after each prompt. No UI work in this phase.
```

### 2.1 Copy content (Haiku is enough for this one)
```
Copy from ~/Documents/avatar-wiki into this repo, without changing file contents:
- public/data/*.json → content/data/
- public/content/*.md → content/articles/
- public/images/** → public/images/ (same structure)
- public/fonts/** → public/fonts/
- src/assets/** → src/assets/
Skip .DS_Store files. Commit.
```

### 2.2 Schemas and types (Opus 5.5, high)
```
Read every file in content/data/*.json and the old components that use them (~/Documents/avatar-wiki/src/components/*InfoBox*.jsx, src/utils/*.js). Add zod and write src/lib/schemas.ts with one Zod schema per collection (characters, fauna, flora, locations, rda, franchise, affiliations) that matches the real data, including optional fields, nested objects and id references. Export inferred TypeScript types and a discriminated union WikiEntry with articleType. Don't change the JSON. Commit.
```

### 2.3 Content loader (Opus 5.5, high)
```
Write src/lib/content.ts (server-only) that:
- loads and validates all JSON collections with the schemas from 2.2, failing loudly with the file and id on error
- merges them into one list tagged with articleType (same as App.jsx in the old repo)
- exposes getAllEntries(), getEntry(id), getEntriesByType(type), getArticleSlugs() (entries with hasPage and an .md file), getArticleMarkdown(slug)
- builds the wiki index (title, name, naviName, humanName → entry), as in the old src/utils/wikiIndex.js
- exposes a helper for the entry's image path, as in the old src/utils/helpers.js getCategoryBoxImageSrc
Cache results per build. Add a small test with vitest for getEntry and the wiki index. Commit.
```

### 2.4 Wiki links plugin
```
Port ~/Documents/avatar-wiki/src/utils/resolveWikiLinks.js to a remark plugin in src/lib/wiki-links.ts that turns [[Label]] into a link to /<id> using the wiki index from content.ts, and leaves unresolved labels as plain text but records them. Add vitest tests for resolved, unresolved and [[Label]]s with trailing letters (e.g. [[hammerhead titanothere]]s). Commit.
```

### 2.5 Content check script
```
Add scripts/check-content.ts and an npm script "check:content" (run with tsx) that prints a report of: entries with hasPage but no .md file, .md files with no entry, id references that point nowhere (habitat, armamentIds, locationId, firstSeen, etc.), missing images, and unresolved [[links]] per article. Exit with code 0 for now (warnings only). Run it and put the report summary in the PR description. Push and open PR "Phase 2: content layer" assigned to me.
```

---

## Phase 3: Article pages

**Model: Sonnet 5.5, medium effort**

### Kick-off
```
Phase 3 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-3-articles from main. Commit after each prompt. Match the look of the old site at ~/Documents/avatar-wiki (Tailwind classes can be reused).
```

### 3.1 Layout
```
Set up src/app/layout.tsx: load the Papyrus font from public/fonts with next/font/local (CSS name PapyrusWeb, like the old index.css), port global styles from ~/Documents/avatar-wiki/src/index.css, default metadata (title template "%s | Avatar Wiki", favicon from src/assets/logo.webp), and a simple not-found.tsx using the old "404 - Article not found" style. Commit.
```

### 3.2 Article route
```
Create src/app/[slug]/page.tsx: generateStaticParams from getArticleSlugs(), dynamicParams = false, generateMetadata with the entry's title/name/humanName/naviName and the first paragraph as description. For now render the title and raw markdown. Build and confirm every article is pre-rendered. Commit.
```

### 3.3 Markdown renderer
```
Port ~/Documents/avatar-wiki/src/components/MarkdownRenderer.jsx and src/utils/renderers.jsx to a typed src/components/MarkdownRenderer.tsx using react-markdown, remark-gfm and the wiki-links plugin. Internal links use next/link, external links open in a new tab, heading anchors still work (e.g. #age). Use it in the article page. Commit.
```

### 3.4 Info boxes
```
Port the info boxes from ~/Documents/avatar-wiki/src/components to typed components in src/components/infobox/: CharacterInfoBox (+Row), FaunaInfoBox (+Row), FloraInfoBox (+Row), LocationInfoBox (+Row), RdaInfoBox (+Row), FranchiseInfoBox (+Row), InfoBrackets, InternalLink. Use the types from src/lib/schemas.ts, no `any`. Pick the box by articleType in the article page, laid out like the old Article.jsx. Push and open PR "Phase 3: article pages" assigned to me, with links to 5 example articles on the preview.
```

---

## Phase 4: Home, categories, header and search

**Model: Sonnet 5.5, medium effort**

### Kick-off
```
Phase 4 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-4-navigation from main. Commit after each prompt. Match the old site's look and behaviour.
```

### 4.1 Header and menu
```
Port Header.jsx, Menu.jsx, MobileOnlyFranchise.jsx, ScrollToTop.jsx, ScrollToTopButton.jsx and utils/useLockBodyScroll.js from ~/Documents/avatar-wiki/src to typed client components. Put the header in the root layout. Category links should go to /category/<name>. Leave the search box as a placeholder. Commit.
```

### 4.2 Search
```
Build a search index at build time from content.ts (id, label, alt names, articleType) and pass it to a client SearchBox component that keeps the old ranking (exact, then starts-with, then includes) from the old Header.jsx. Keyboard: arrow keys and Enter to open, Escape to close. Works in both desktop header and mobile panel. Commit.
```

### 4.3 Category pages
```
Create src/app/category/[name]/page.tsx with generateStaticParams for the 10 categories (characters, navi, rda, flora, fauna, games, avatars, humans, weapons, vehicles). Port the filtering and A–Z grouping from ~/Documents/avatar-wiki/src/pages/*.jsx and CategoryBox.jsx into one shared, typed component where the pages are alike. Keep separate sections where the old pages differ. Commit.
```

### 4.4 Home page
```
Port ~/Documents/avatar-wiki/src/pages/Home.jsx and its components (Explore, ExploreItem, Franchise, LargeFranchise, MediumFranchise, FranchiseElement, FeaturedCharacters, FeaturedCharactersItem, About, Section, SectionHeading, FadeEffect*) to src/app/page.tsx. Daily featured entries use selectFeaturedEntries from the old helpers.js; compute them on the client or with revalidate = 86400 so they change daily. Commit.
```

### 4.5 Page transitions
```
Add the fade page transition from the old PageTransition.jsx using motion/react in a template.tsx, plus the staggered list animations (containerVariants/itemVariants). Respect prefers-reduced-motion. Push and open PR "Phase 4: home, categories, header, search" assigned to me.
```

---

## Phase 5: Polish

**Model: Sonnet 5.5, medium effort. 5.5 can run on Haiku 5.5, low.**

### Kick-off
```
Phase 5 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-5-polish from main. Commit after each prompt.
```

### 5.1 Redirects
```
In next.config.ts add permanent redirects from /category:<name> (old URLs) to /category/<name> for all 10 categories. Verify with a production build and curl -I. Commit.
```

### 5.2 Images
```
Replace <img> tags with next/image across the app, with sizes that match each layout and priority on above-the-fold images (home hero, article infobox image). Make sure no layout shift happens. Commit.
```

### 5.3 SEO
```
Add src/app/sitemap.ts (home, categories, every article), src/app/robots.ts, and an Open Graph image per article with the entry image and title (opengraph-image.tsx in [slug]). Commit.
```

### 5.4 Audit
```
Run a production build, start it, and run Lighthouse (mobile) on /, /category/characters and /jake-sully. Fix accessibility issues (alt text, contrast, labels, heading order) and anything that drops performance under 90. Report before/after scores in the PR description. Commit.
```

### 5.5 README (Haiku 5.5, low)
```
Rewrite README.md for v2: what it is, live link, tech stack (Next.js, TypeScript, Tailwind, static generation), how content works (content/data, content/articles, [[Wiki Links]], check:content), scripts, and deployment (main = production, PR previews). Keep the portfolio tone of the old README. Push and open PR "Phase 5: polish" assigned to me.
```

---

## Phase 6: Go live

**Model: Haiku 5.5, low effort.** Mostly your steps from CHECKLIST.md. The AI only helps.

### 6.0 Walkthrough
```
Walk me step by step through pointing my existing Vercel project (avatar-wiki.vercel.app) at the GitHub repo MadariBalint/avatar-wiki-v2 with main as production, and what to check afterwards. Wait for me to confirm each step.
```

### 6.1 Old repo note
```
In ~/Documents/avatar-wiki, on a new branch, add a note at the top of README.md that this version is archived and v2 lives at https://github.com/MadariBalint/avatar-wiki-v2. Open a PR assigned to me.
```

---

## Phase 7: Later, only if needed

**Model: Opus 5.5, high for the design prompt, Sonnet 5.5 for the rest.** The prompts get written once we know what you want (admin editor, uploads, accounts).
