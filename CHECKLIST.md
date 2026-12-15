# Avatar Wiki v2: migration checklist

Tick items as they're finished. Each item says who owns it:

- **🤖 AI**: Claude does it, usually in a pull request.
- **👤 Bálint**: you do it, or you check and approve what the AI did.

The prompts for each 🤖 item are in [PROMPTS.md](PROMPTS.md), grouped by phase with the same numbers.
Phases run one thread at a time. Every phase ends with a PR. You review its Vercel preview and merge it.

Old site for reference: `~/Documents/avatar-wiki` · live at https://avatar-wiki.vercel.app

---

## Phase 0: Setup ✅

- [x] 🤖 Create `~/Documents/avatar-wiki-v2` with git on `main`
- [x] 🤖 Create the private GitHub repo and push `main`
- [x] 🤖 Analyze the old repo and the Google Drive folder, then write the plan
- [x] 👤 Read and approve the plan (no database for now)
- [x] 🤖 Write CHECKLIST.md and PROMPTS.md

## Phase 1: Scaffold and preview deployments

- [x] 🤖 1.1 Scaffold Next.js + TypeScript + Tailwind + ESLint (App Router, `src/` dir)
- [x] 🤖 1.2 Add Prettier and the Tailwind Prettier plugin, plus `lint`, `format` and `typecheck` scripts
- [x] 🤖 1.3 Add a GitHub Actions check that runs lint, typecheck and build on every PR
- [x] 👤 Create a **new, temporary** Vercel project from `avatar-wiki-v2` (Add New → Project → Import). Production branch: `main`. Don't touch the existing avatar-wiki project.
- [x] 👤 Open the PR's Vercel preview link and check that the starter page loads
- [x] 👤 Merge the Phase 1 PR

## Phase 2: Content layer

- [x] 🤖 2.1 Copy `public/data`, `public/content`, `public/images`, `public/fonts` and `src/assets` from the old repo
- [x] 🤖 2.2 Write Zod schemas and TypeScript types for every JSON collection
- [x] 🤖 2.3 Write `lib/content.ts`, which loads, validates and merges the data and reads articles by slug
- [x] 🤖 2.4 Write the `[[Wiki Link]]` resolver as a remark plugin
- [x] 🤖 2.5 Add a `check:content` script that reports broken ids, missing images and broken `[[links]]`
- [ ] 👤 Look at the `check:content` report and decide what to fix in the content (e.g. the typo'd links)
- [ ] 👤 Merge the Phase 2 PR

## Phase 3: Article pages

- [ ] 🤖 3.1 Root layout: Papyrus font, base colors, header placeholder, `not-found.tsx`
- [ ] 🤖 3.2 Static `[slug]` route with `generateStaticParams` and `generateMetadata`
- [ ] 🤖 3.3 Markdown renderer (react-markdown + remark-gfm + wiki links, internal vs external links)
- [ ] 🤖 3.4 Port the info boxes as typed components: Character, Fauna, Flora, Location, RDA, Franchise
- [ ] 👤 On the preview, compare 5–10 articles with the live site (e.g. jake-sully, ikran, amp, pandora, avatar-twow)
- [ ] 👤 Merge the Phase 3 PR

## Phase 4: Home, categories, header and search

- [ ] 🤖 4.1 Header, mobile menu (with body-scroll lock) and scroll-to-top button
- [ ] 🤖 4.2 Build-time search index and the autocomplete search box
- [ ] 🤖 4.3 Category pages under `/category/[name]` (all 10 categories, A–Z grouping)
- [ ] 🤖 4.4 Home page: explore section, franchise sections, daily featured entries, about
- [ ] 🤖 4.5 Page transitions with Motion
- [ ] 👤 Check the preview on desktop **and** phone: menu, search, every category page
- [ ] 👤 Merge the Phase 4 PR

## Phase 5: Polish

- [ ] 🤖 5.1 Redirects from the old `/category:x` URLs to `/category/x`
- [ ] 🤖 5.2 Switch images to `next/image` with proper sizes
- [ ] 🤖 5.3 Sitemap, robots.txt, Open Graph images per article
- [ ] 🤖 5.4 Lighthouse and accessibility pass, then fix the findings
- [ ] 🤖 5.5 Rewrite the README for v2
- [ ] 👤 Run Lighthouse on the preview yourself (Chrome DevTools → Lighthouse), share anything that looks off
- [ ] 👤 Merge the Phase 5 PR

## Phase 6: Go live

- [ ] 👤 Final full click-through of the v2 preview
- [ ] 👤 (Optional) Make the GitHub repo public for your portfolio
- [ ] 👤 In the **existing** avatar-wiki Vercel project: Settings → Git → disconnect `avatar-wiki`, connect `avatar-wiki-v2` (Claude walks you through this live)
- [ ] 👤 Check that https://avatar-wiki.vercel.app now serves v2
- [ ] 👤 Delete the temporary Vercel project
- [ ] 🤖 6.1 Archive note in the old repo README pointing to v2
- [ ] 👤 (Optional) Protect `main` on GitHub so changes land only through PRs

## Phase 7: Later, only if needed

- [ ] 👤 Decide whether you want an admin editor, uploads or accounts. If not, stop here.
- [ ] 👤 Create a free Supabase project
- [ ] 🤖 7.x Supabase local dev via Docker (`supabase start`), schema, migration script and admin pages (prompts written when we get there)

## Content fixes (later)

Found by `npm run check:content` in Phase 2. Not urgent: the site handles all of these. Fix them yourself, or ask Claude (🤖). Run `npm run check:content` again afterwards to see what's left.

- [ ] `firstSeen: "pandorapedia"` in flora `pitcher` and `yovo` matches no franchise entry. Add a Pandorapedia franchise entry, or point it to an existing one.
- [ ] `firstSeen: "jsatg"` in rda `mbs-22a` matches nothing. Probably a typo for `jcatg`.
- [ ] `residentIds: "avatar"` in locations `hells-gate`, `avatar-compound` and `old-school-house` points to the 2009 movie, not to avatars. Use a value like `"human"` for "avatars in general".
- [ ] Wiki link typos in articles: `[[Neteyam's]]` (avatar-faa), `[[Avatar: The Way of Water and]]` (kiri), `[[Na’vi]]` with a curly apostrophe (kinglor), and `[[Avatar]]` (the movie's title is "Avatar (2009)", so it never matches). The full list of unresolved links is in the report.
- [ ] 11 entries have no image: characters `sylwanin`, `ninat`, `eywa`, `mutxuk`, `paz-socorro`, `kamun`, `oma`, `popiti`, `tuvat`, `bob`, and rda `iv`.
- [ ] (Optional) Rename legacy keys: fauna `direhorse` `skinColors` → `skinColor`, fauna `toruk` `legnth` → `length` and `eyeColor` → `eyeColors`, and the bare years in `moat`'s `homeHistory` periods → `{ "year": … }`.
