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
- [x] 👤 Look at the `check:content` report and decide what to fix in the content (e.g. the typo'd links)
- [x] 👤 Merge the Phase 2 PR

## Phase 3: Article pages

- [x] 🤖 3.1 Root layout: Papyrus font, base colors, header placeholder, `not-found.tsx`
- [x] 🤖 3.2 Static `[slug]` route with `generateStaticParams` and `generateMetadata`
- [x] 🤖 3.3 Markdown renderer (react-markdown + remark-gfm + wiki links, internal vs external links)
- [x] 🤖 3.4 Port the info boxes as typed components: Character, Fauna, Flora, Location, RDA, Franchise
- [x] 👤 On the preview, compare 5–10 articles with the live site (e.g. jake-sully, ikran, amp, pandora, avatar-twow)
- [x] 👤 Merge the Phase 3 PR

## Phase 4: Home, categories, header and search

- [x] 🤖 4.1 Header, mobile menu (with body-scroll lock) and scroll-to-top button
- [x] 🤖 4.2 Build-time search index and the autocomplete search box
- [x] 🤖 4.3 Category pages under `/category/[name]` (all 10 categories, A–Z grouping)
- [x] 🤖 4.4 Home page: explore section, franchise sections, daily featured entries, about
- [x] 🤖 4.5 Page transitions with Motion
- [x] 👤 Check the preview on desktop **and** phone: menu, search, every category page
- [x] 👤 Merge the Phase 4 PR

## Phase 5: Polish

- [x] 🤖 5.1 Redirects from the old `/category:x` URLs to `/category/x`
- [x] 🤖 5.2 Switch images to `next/image` with proper sizes
- [x] 🤖 5.3 Sitemap, robots.txt, Open Graph images per article
- [x] 🤖 5.4 Lighthouse and accessibility pass, then fix the findings
- [x] 🤖 5.5 Rewrite the README for v2
- [x] 👤 Run Lighthouse on the preview yourself (Chrome DevTools → Lighthouse), share anything that looks off
- [x] 👤 Merge the Phase 5 PR

## Phase 6: Go live

- [x] 👤 Final full click-through of the v2 preview
- [x] 👤 (Optional) Make the GitHub repo public for your portfolio
- [x] 👤 In the **existing** avatar-wiki Vercel project: Settings → Git → disconnect `avatar-wiki`, connect `avatar-wiki-v2` (Claude walks you through this live)
- [x] 👤 Check that https://avatar-wiki.vercel.app now serves v2
- [x] 👤 Delete the temporary Vercel project
- [x] 🤖 6.1 Archive note in the old repo README pointing to v2 (PR: MadariBalint/avatar-wiki#1)
- [x] 👤 (Optional) Protect `main` on GitHub so changes land only through PRs

## Redesign (2026-12-24)

- [x] 🤖 New layout for phones, tablets and computers, from the approved mockup
- [ ] 👤 Check the Vercel preview on your phone and computer
- [x] 👤 Merge the redesign PR

## Phase 7: Planning ✅

- [x] 👤 Decide what comes next: an admin editor, with login, articles and pictures in Firebase
- [x] 🤖 Write the production plan
- [x] 🤖 Add phases 8 to 13 to this file and PROMPTS.md

## Phase 8: Visitor fixes

- [x] 🤖 8.1 Back button and filters
- [x] 🤖 8.2 Places page
- [x] 🤖 8.3 Search
- [x] 🤖 8.4 Picture viewer
- [x] 🤖 8.5 404, tabs and franchise pages
- [x] 🤖 8.6 Reading an article
- [ ] 👤 Check the preview on your phone and computer
- [ ] 👤 Merge the Phase 8 PR

## Phase 9: Firebase foundation

- [ ] 👤 9.1 Create the two free Firebase projects and add the keys to Vercel, with Claude's help. No card yet
- [ ] 🤖 9.2 Data design
- [ ] 🤖 9.3 Two sources
- [ ] 🤖 9.4 Import and compare
- [ ] 👤 Merge the Phase 9 PR

## Phase 10: Login and admin frame

- [ ] 🤖 10.1 Sign-in
- [ ] 🤖 10.2 Checks on every action
- [ ] 🤖 10.3 Article list
- [ ] 👤 Sign in on the preview, then try a second account and see it refused
- [ ] 👤 Turn on two-step verification for your Google account (recommended)
- [ ] 👤 Merge the Phase 10 PR

## Phase 11: Editor and publishing

- [ ] 🤖 11.1 Text editor
- [ ] 🤖 11.2 Fact forms
- [ ] 🤖 11.3 Autosave
- [ ] 🤖 11.4 Publish, history and bin
- [ ] 👤 Write a real article on the preview from your phone
- [ ] 👤 Merge the Phase 11 PR

## Phase 12: Pictures and crop editor

- [ ] 👤 12.1 Turn on Blaze with your card and set the €1 alert, with Claude's help
- [ ] 🤖 12.2 Uploads
- [ ] 🤖 12.3 Library and article pictures
- [ ] 🤖 12.4 Crop editor and move
- [ ] 👤 Crop the animal, weapon and game cards the way you want
- [ ] 👤 Merge the Phase 12 PR

## Phase 13: Safety copies and go live

- [ ] 🤖 13.1 Safety copies
- [ ] 🤖 13.2 Security and accessibility check
- [ ] 👤 Merge the Phase 13 PR
- [ ] 👤 13.3 Say yes to the switch, change the setting in Vercel and publish the first article
