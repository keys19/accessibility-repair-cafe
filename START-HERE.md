# Start here: building the forum with Claude Code

This is your step-by-step guide. Do the steps in order. Each **Prompt** box is text you copy into Claude Code.

---

## Part 1: Put these files in your project folder

Your project folder should look like this (it's fine if Impeccable already added `.claude/` and `.impeccable/`):

```
your-project/
├── CLAUDE.md            ← rules Claude Code reads automatically every time
├── PRODUCT.md           ← who it's for (Impeccable reads this)
├── DESIGN.md            ← how it looks (Impeccable reads this)
├── START-HERE.md        ← this guide
├── docs/mockups/        ← your screenshots (add more any time)
└── supabase/
    ├── migrations/20261208000000_init.sql   ← the database
    └── seed.sql                              ← starter tags and communities
```

Tip: drop any new mockup screenshot into `docs/mockups/` and mention it in your prompt. Claude Code can look at images.

---

## Part 2: Create the database (pick ONE way)

### Way A: paste it (easiest, recommended for your first time)
1. Open your Supabase project, then **SQL Editor**, then **New query**.
2. Open `supabase/migrations/20261208000000_init.sql`, copy everything, paste it in, and press **Run**. You should see "Success. No rows returned."
3. Do the same with `supabase/seed.sql`.
4. Check **Table Editor**: you should see `posts`, `comments`, `tags` and more, and `tags` should have about 20 rows.

You may see "security definer view" warnings in Supabase's **Advisors**. Those two views are intentional: they're how anonymous posts stay anonymous.

### Way B: let Claude Code do it with the Supabase CLI
Claude Code can run the commands, but **you** have to do the sign-in step in the terminal:
1. In the terminal, in your project folder, run `npx supabase login` (it opens your browser).
2. Then paste this prompt:

> **Prompt:** Link this folder to my Supabase project using `npx supabase init` (if needed) and `npx supabase link`. Ask me for the project ref; it's in my Supabase dashboard URL. Then push the migration in supabase/migrations with `npx supabase db push`, and run supabase/seed.sql against the linked database. Tell me each command before you run it.

(There's also a Supabase MCP connector that lets Claude Code talk to your database directly. It's handy later, but you don't need it to start.)

### After either way
1. **Supabase → Authentication → Providers**: make sure **Email** is on. Magic link (sign-in by email link) is the friendliest option for your users: no password to remember.
2. Make yourself an admin. Sign up on your site first, then run this in the SQL Editor:
   ```sql
   update public.profiles set is_admin = true
   where id = (select id from auth.users where email = 'YOUR-EMAIL-HERE');
   ```

---

## Part 3: Your keys (keep them safe)
In Supabase, go to **Project Settings → API** (or **API Keys**). You need two things:
- the **Project URL**
- the **anon / publishable** key (this one is safe to use in the website)

**Never** paste the `service_role` / secret key into chat or into website code. Claude Code will create a `.env.local` file; you paste the two values in yourself.

---

## Part 4: The prompts, in order

**How to work with Claude Code:**
- **One prompt = one feature.** After it's done, open the site and click around (`npm run dev`, then http://localhost:3000).
- **Use plan mode for big steps:** press `Shift+Tab` until it says "plan mode". Claude explains its plan first, and you say "go" or "change X".
- **Save your progress** after each step that works. Ask "commit this with a short message". If something breaks later, you can always go back.
- **Start fresh** with `/clear` between big features, so Claude isn't confused by old context. CLAUDE.md is re-read automatically.
- **Show, don't describe.** Screenshot what looks wrong, paste it in, and say "this spacing is off" or "make this match docs/mockups/discover-desktop.png".
- **If it goes in circles:** say "stop. explain what's going wrong in simple words, then suggest 2 options."

### Step 1: Create the app
> **Prompt:** Read CLAUDE.md, PRODUCT.md and DESIGN.md. Then create a Next.js app in this folder (App Router, TypeScript, Tailwind, ESLint, `src/` folder) without deleting my existing files. Set up Atkinson Hyperlegible Next with next/font and turn the DESIGN.md colours, spacing and radii into Tailwind theme tokens. Make the home page just say "Hello" for now. Tell me how to run it.

### Step 2: Connect Supabase and sign-in
> **Prompt:** Connect the app to Supabase with @supabase/ssr (browser client, server client, and middleware that keeps the session fresh). Create `.env.local.example` with the two variable names and tell me where to paste my real values. Add sign-up and sign-in pages using email magic links. Sign-up asks for a display name and passes it as `display_name`. Follow DESIGN.md and CLAUDE.md accessibility rules. Generate TypeScript types from the database if you can.

### Step 3: The awning header and page shell
> **Prompt:** /impeccable shape the site header and page shell. Use docs/mockups/awning-navbar.png: cerulean fabric panels with a scalloped bottom edge, logo, nav links, search, Help, "Ask a question", Sign in or avatar. Include a skip-to-content link and a mobile menu. Then build it.

### Step 4: Discover page
> **Prompt:** /impeccable shape the Discover page using docs/mockups/discover-desktop.png and the Discover and mobile parts of docs/mockups/all-pages-overview.png. It reads from posts_public with tag filters (device and system, topics, who it helps), a status filter, "hide posts about" a tag, sort, pagination, loading skeletons, and the empty state that suggests which filter to remove. Filters live in the URL so results can be shared. On phones, filters open in a full-screen sheet. Then build it.

### Step 5: Post page
> **Prompt:** Build the post page at /posts/[id]. It shows the post, tags, screenshot with alt text, upvote, save, and report. Comments are split into three tabs or sections: Talk, Fix, and Resources (the `section` column), with replies (parent_id). The post author can mark a comment as the fix, which sets answer_id and status 'solved'. Count a view with the increment_post_view RPC. Anonymous authors show as "Anonymous". Follow DESIGN.md.

### Step 6: Ask a question
> **Prompt:** /impeccable shape the "Ask a question" flow. Principle from PRODUCT.md: people ask in their own words; they never have to diagnose the problem. Steps: what's happening (plain-language box with an example), which device (tag picker with search), what helps you (need tags), optional screenshot upload to the `screenshots` bucket with a required short description, and "post anonymously". Save to posts and post_tags. If they came from an empty search, pre-fill the tags. Then build it.

### Step 7: Saved and folders
> **Prompt:** Build the Saved page and the "Save to a folder" sheet from docs/mockups/all-pages-overview.png using saved_items, saved_folders and saved_folder_items: All saved, folders with counts, new folder, rename, delete folder (deleting a folder keeps the posts in All saved), and the same filters as Discover.

### Step 8: Home page (signed in)
> **Prompt:** Build the signed-in Home page from docs/mockups/all-pages-overview.png: your groups with new-post counts, your interests (tag_follows) with Edit, a feed from your groups with tabs Latest / Most upvoted / Unanswered, "Recommended for you" with a plain-language reason ("Because Android 15 and Reading text"), and "A group you might like". Signed-out visitors see a simple welcome version instead.

### Step 9: Reading settings
> **Prompt:** Build a Reading settings page using profile_prefs: text size, font, line spacing, contrast (default/high), theme (light/dark/system) and reduce motion. Apply the choices site-wide with CSS variables, with a live preview paragraph. Signed-out visitors can also change settings (save them in the browser).

### Step 10: Guides, communities, moderation
> **Prompt:** Build Guides (list, guide page, "suggest an edit" using guide_edits, and the author accepting or rejecting edits), Groups (list, group page with rules and start guide, join or leave), and a simple admin Reports page that lists pending reports and calls resolve_reports to keep or remove content.

### Step 11: Check everything
> **Prompt:** /impeccable audit the whole site. Then fix the top problems, starting with accessibility.

> **Prompt:** /impeccable polish the Discover page.

Also try yourself: use the site with only the keyboard (Tab, Enter, Esc), zoom the browser to 200%, and turn on your phone's screen reader (TalkBack or VoiceOver).

### Step 12: Put it online
> **Prompt:** Help me deploy this to Vercel step by step, including where to put my Supabase keys and which Supabase Auth URLs to update for magic links.

---

## Things still to decide (tell Claude when you do)
- ~~The site's name~~ Decided: Common Ground.
- Whether answerers are credited or paid, and how.
- Who moderates besides you.
