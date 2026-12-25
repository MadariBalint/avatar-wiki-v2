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
| 8 Visitor fixes | Sonnet, medium | none |
| 9 Firebase foundation | Sonnet, medium | **9.2 and 9.3 on Opus, high** (the data design) |
| 10 Login and admin frame | Sonnet, medium | **10.1 and 10.2 on Opus, high** (security) |
| 11 Editor and publishing | Sonnet, medium | none |
| 12 Pictures and crop editor | Sonnet, medium | **12.1 and 12.2 on Opus, high** (upload security) |
| 13 Safety copies and go live | Haiku, low | **13.2 on Opus, high** (security check) |

For phases 8 to 13, use the newest version of the named model.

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

## Phase 7: Planning ✅

Decided on 2026-12-25: login, articles and pictures all go in Firebase. Phases 8 to 13 build it.

Rules for all of them:

- The live site keeps running on the files in `content/` until phase 13.
- The repo is public. Keys and the allowed account's address go only into Vercel's settings and `.env.local`, never into git.
- Only one account can create, edit, upload or delete. Visitors never need an account.

---

## Phase 8: Visitor fixes

**Model: Sonnet, medium effort**

### Kick-off
```
Phase 8 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-8-visitor-fixes from main. Commit after each prompt. No Firebase in this phase. Check every change at phone and desktop width.
```

### 8.1 Back button and filters
```
Make the Back button return to the exact card the visitor came from, with the category filter still on. Make the filter match other names too, and add trait chips from the existing data, such as flying, herbivore or fruit. Commit.
```

### 8.2 Places page
```
Add a Places page for the location entries that have an article (18 at the time of writing). Link it from the menu and the home page, and use wide cards. Add it to the sitemap. Commit.
```

### 8.3 Search
```
Improve search: match nicknames and other names, ignore accents and apostrophes, forgive small typos, and show a small picture per result. Load the index only when someone opens search. Add vitest tests for "toruk makto", "awaatlu" and a typo. Commit.
```

### 8.4 Picture viewer
```
Make article pictures open full screen with zoom. Escape, the Close button and the browser's back button close it and return to the same spot. Keep focus inside while it is open. Commit.
```

### 8.5 404, tabs and franchise pages
```
Make the 404 page offer the closest matching articles, a search box and a home link. Remember the chosen films/books/comics/games tab in the URL so it can be shared, and give each of the four a full page. Commit.
```

### 8.6 Reading an article
```
Mark the current section in the contents list, add a copyable link to each heading, and end each article with related articles, previous and next in its category, and a footer. Add a "Skip to content" link. Keep the menu, All facts and Scroll to top as they are. Push and open PR "Phase 8: visitor fixes" assigned to me.
```

---

## Phase 9: Firebase foundation

**Model: Sonnet, medium effort. Switch to Opus, high for 9.2 and 9.3.**

### Kick-off
```
Phase 9 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-9-firebase from main. Commit after each prompt. Previews only: the live site must keep reading files. Pictures stay in public/images.
```

### 9.1 Project walkthrough
```
Walk me step by step through creating two Firebase projects on the free Spark plan, one live and one for tests, with Firestore in a European region, and putting the keys into Vercel (test keys for Preview, live keys for Production). Recheck the region choice and current limits in the official docs first. Never ask me to paste a key into the chat. Wait for me to confirm each step.
```

### 9.2 Data design (Opus, high)
```
Design the Firestore collections drafts, live, history, pictures, redirects, people and site/index. Reuse the Zod schemas to validate every write. Exclude the article text from indexes. Write security rules that refuse all direct access, with tests in the Firebase emulator. Commit.
```

### 9.3 Two sources (Opus, high)
```
Keep src/lib/content.ts as the only door to the content and put two sources behind it, files and Firestore, chosen by one environment variable that defaults to files. Cache by tag, one per article plus one for the index. Let new articles appear without a build, and still return 404 for unknown addresses. CI must build from files with no keys. Commit.
```

### 9.4 Import and compare
```
Write a repeatable import script from content/ to Firestore, with a dry run and a refusal to touch the live project without an extra flag. Write a check that every page built from Firestore matches the page built from files. Push and open PR "Phase 9: Firebase foundation" assigned to me.
```

---

## Phase 10: Login and admin frame

**Model: Sonnet, medium effort. Switch to Opus, high for 10.1 and 10.2.**

### Kick-off
```
Phase 10 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-10-admin from main. Commit after each prompt. The admin works on previews only for now.
```

### 10.1 Sign-in (Opus, high)
```
Add Google sign-in at /admin with Firebase Auth, using the popup. Create an HttpOnly, Secure session cookie of at most 14 days. Allow only the account named in an environment variable, and show anyone else "This account can't edit the wiki" with a way back. Keep /admin out of search engines. Commit.
```

### 10.2 Checks on every action (Opus, high)
```
Write one server helper that checks the session and the allowed account, and use it in every admin page, server action and route handler. Test it signed out, with a wrong account, and with an expired session. Commit.
```

### 10.3 Article list
```
Build the admin home: all articles with search, type and status, plus a list of missing articles taken from unresolved [[links]], sorted by how often each is mentioned. It must work well on a phone. Push and open PR "Phase 10: login and admin frame" assigned to me.
```

---

## Phase 11: Editor and publishing

**Model: Sonnet, medium effort**

### Kick-off
```
Phase 11 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-11-editor from main. Commit after each prompt. Write to the test project only. Every action uses the check from 10.2.
```

### 11.1 Text editor
```
Build the article editor with Markdown text, [[link]] suggestions while typing, and a live preview that uses the site's own renderer. Tabs on a phone: Text, Facts, Picture. Commit.
```

### 11.2 Fact forms
```
Build a fact form for each article type from the Zod schemas, with clear messages next to the field. Commit.
```

### 11.3 Autosave
```
Save drafts automatically and show Saved or Not saved yet. Keep a copy on the device when offline or signed out. If the article changed on another device, show both versions instead of overwriting. Commit.
```

### 11.4 Publish, history and bin
```
Add pre-publish checks (only a missing title or an address already in use blocks), Publish that refreshes just the affected pages, version history with restore, redirects for renamed articles, and a bin for deleted ones. Push and open PR "Phase 11: editor and publishing" assigned to me.
```

---

## Phase 12: Pictures and crop editor

**Model: Sonnet, medium effort. Switch to Opus, high for 12.1 and 12.2.**

### Kick-off
```
Phase 12 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-12-pictures from main. Commit after each prompt. Keep originals exactly as uploaded.
```

### 12.1 Storage walkthrough (Opus, high)
```
Walk me through turning on the Blaze plan for both projects, a budget alert at 1 euro, and a storage bucket in us-east1. Recheck current prices and free amounts first, and say clearly that an alert doesn't stop spending. I enter the card myself. Test whether a daily request cap can stop a sudden flood, and report what you find. Wait for me to confirm each step.
```

### 12.2 Uploads (Opus, high)
```
Let the server check who I am, then give the browser a short-lived upload link for one file, because Vercel functions accept 4.5 MB at most. Allow JPG, PNG and WebP up to 25 MB and 8192 pixels per side, enforced on the server side too. Show progress, and state the file's size when it is refused. Storage rules refuse all direct changes. Commit.
```

### 12.3 Library and article pictures
```
Build the picture library: description, credit, main colour, size, and which articles use each picture. Warn before deleting one in use. Allow several pictures with captions inside an article, with swipe in the full-screen viewer. Cards and articles get resized copies, at most 5 sizes per picture. Full screen loads the original. Commit.
```

### 12.4 Crop editor and move
```
Build the cover editor for every card type: fill or show whole picture, position and zoom, with live card previews. Carry over imageFocus. Animal, weapon and game cards start on "Show whole picture". Move the current pictures to the test project with a repeatable script. Push and open PR "Phase 12: pictures and crop editor" assigned to me.
```

---

## Phase 13: Safety copies and go live

**Model: Haiku, low effort. Switch to Opus, high for 13.2.**

### Kick-off
```
Phase 13 of Avatar Wiki v2 (see CHECKLIST.md / PROMPTS.md). Create branch phase-13-go-live from main. Commit after each prompt. Don't switch the live site until I say yes.
```

### 13.1 Safety copies
```
Add a weekly GitHub Action that saves the published articles in today's file format on a separate branch, never drafts, because the repo is public. Add a "Download everything" button in the admin that includes drafts and pictures. Commit.
```

### 13.2 Security and accessibility check (Opus, high)
```
Review sign-in, every admin action, uploads, security rules and environment variables for ways around the single-account rule, and fix what you find. Then check the admin and public pages for accessibility. Report both in the PR description. Push and open PR "Phase 13: safety copies and go live" assigned to me.
```

### 13.3 Switch over
```
After the PR is merged and I say yes: run the import into the live project, compare every page, then walk me through changing the content setting in Vercel. Show me how to switch back first.
```
