# accessibility-repair-cafe
Common Ground is a digital-accessibility repair cafe

A peer-help forum where disabled people, older adults and people new to tech get fixes for everyday tech problems from people who've already fixed the same thing. See `PRODUCT.md` for who it's for and `DESIGN.md` for the visual system.

## Run it locally

1. Install dependencies: `npm install`
2. Copy your Supabase Project URL and anon/publishable key into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   ```
3. Start the dev server: `npm run dev`, then open http://localhost:3000

## Useful commands

- `npm run lint` and `npm run build`: check for errors
- `npm run gen:types`: regenerate database types after a new migration

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS, Supabase (`@supabase/ssr`). Database migrations live in `supabase/migrations/`.
