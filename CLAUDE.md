# Project rules for Claude

A peer-help forum where disabled people, older adults and people new to tech get fixes for everyday tech problems from people who've already fixed the same thing.
Never run git commit or git push. Never add "Co-Authored-By" or "Generated with Claude Code" to anything. I commit and push myself.

## Read first
- `PRODUCT.md`: who it's for and what we've promised them. Follow it.
- `DESIGN.md`: the visual system (colours, type, components). Every screen must follow it.
- `docs/mockups/`: screenshots of the agreed designs. Match them.
- `supabase/migrations/`: the database. Read it before writing any query.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS.
- Supabase for the database, sign-in and screenshot storage, via `@supabase/ssr`.
- Fonts: Atkinson Hyperlegible Next via `next/font/google`.
- Ask before adding any other library.

## Database rules
- **Read posts and comments from the `posts_public` and `comments_public` views**, never the raw `posts` and `comments` tables. The views hide reported content and mask anonymous authors.
- Write to the raw tables (`posts`, `comments`, etc.). Counts (upvotes, comments) update automatically; never set them from the app.
- Count a view with `supabase.rpc('increment_post_view', { p_post_id })`.
- Admins resolve reports with `supabase.rpc('resolve_reports', { p_item_type, p_item_id, p_status })`.
- Sign-up must pass `options: { data: { display_name } }` so the profile gets a name.
- Any database change goes in a NEW file in `supabase/migrations/`. Never edit an old migration.
- Never use the service-role (secret) key in browser code. Never commit `.env.local`.

## Accessibility is the floor, not a feature
- WCAG 2.2 AA on every screen. Real `<button>`, `<a>`, `<label>`, headings in order, landmarks (`header`, `nav`, `main`).
- Visible focus on everything (3px Sceptre Red outline). Fully usable with keyboard only.
- Click targets at least 44×44px. Text at least 16px for sentences.
- Never show meaning with colour alone; add a word or icon.
- Must work at 320px wide and at 200% zoom. Respect `prefers-reduced-motion` and the user's `profile_prefs`.
- Every image needs alt text; screenshot uploads ask the poster for a short description.
- Errors say what happened and how to fix it, in plain words.

## Working style
- Small steps: one feature at a time; say what you'll change before changing it.
- After each feature: run `npm run lint` and `npm run build`, and fix errors.
- Use Impeccable (`/impeccable ...`) for design work: `shape` before a new page, `audit` and `polish` after.
- Use realistic sample content, clearly sample; never invent real-sounding stats or testimonials.
