import { Fredoka } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAllTags, hydratePosts, type Tag } from "@/lib/data";
import { discoverHref, tagSlug } from "@/lib/discover";
import { TagChip } from "@/components/posts/badges";
import { PostCard, rowList } from "@/components/posts/post-card";
import { IconPlus } from "@/components/ui/icons";
import { btn } from "@/components/ui/styles";
import { WaveStitch } from "@/components/ui/wave-stitch";

const STEPS = [
  {
    title: "Post a problem",
    body: "Say what's going wrong the way you'd say it out loud. You don't need to know the technical name for it.",
  },
  {
    title: "Fix it together",
    body: "People who've had the same problem on the same kind of device reply with what worked for them.",
  },
  {
    title: "It becomes a guide",
    body: "A fix that works is marked, and can be turned into a step-by-step guide for the next person.",
  },
];

const STICKER_TAGS = ["Screen readers", "Android phone", "Text size", "Low vision", "iPhone", "Video calls"];
const fredoka = Fredoka({ subsets: ["latin"], weight: ["600"], variable: "--font-fredoka" });

function GrassStrip() {
  return (
    <svg aria-hidden="true" focusable="false" className="shop-grass block h-14 w-full">
      <defs>
        <pattern id="cg-grass" width="240" height="56" patternUnits="userSpaceOnUse">
          <path fill="var(--cg-grass-deep)" d="M5 56C5 28 2.9 16 11 16C19.1 16 23 36 23 56ZM26 56C26 21 28.8 6 36 6C43.2 6 42 31 42 56ZM43 56C43 32.2 48.9 22 57 22C65.1 22 61 39 61 56ZM76 56C76 35 72.8 26 80 26C87.2 26 92 41 92 56ZM95 56C95 23.8 96.9 10 105 10C113.1 10 113 33 113 56ZM114 56C114 30.8 119.8 20 127 20C134.2 20 130 38 130 56ZM147 56C147 33.6 144.9 24 153 24C161.1 24 165 40 165 56ZM168 56C168 22.4 167.8 8 175 8C182.2 8 184 32 184 56ZM185 56C185 29.4 189.9 18 198 18C206.1 18 203 37 203 56ZM218 56C218 36.4 221.8 28 229 28C236.2 28 234 42 234 56Z" />
          <path fill="var(--cg-sage)" d="M-6 56C-6 42 -9 36 0 36C9 36 14 46 14 56ZM234 56C234 42 231 36 240 36C249 36 254 46 254 56ZM15 56C15 36.4 16.9 28 25 28C33.1 28 33 42 33 56ZM34 56C34 40.6 39 34 48 34C57 34 54 45 54 56ZM56 56C56 46.2 57 42 66 42C75 42 76 49 76 56ZM82 56C82 39.2 80 32 89 32C98 32 102 44 102 56ZM103 56C103 35 105.9 26 114 26C122.1 26 121 41 121 56ZM122 56C122 43.4 128 38 137 38C146 38 142 47 142 56ZM139 56C139 46.9 137.9 43 146 43C154.1 43 157 49.5 157 56ZM156 56C156 39.2 153 32 162 32C171 32 176 44 176 56ZM177 56C177 35 178.9 26 187 26C195.1 26 195 41 195 56ZM196 56C196 42 202 36 211 36C220 36 216 46 216 56ZM214 56C214 45.5 213 41 222 41C231 41 234 48.5 234 56ZM229 56C229 43.4 231.9 38 240 38C248.1 38 247 47 247 56ZM-11 56C-11 43.4 -8.1 38 0 38C8.1 38 7 47 7 56Z" />
          <rect y="50" width="240" height="6" fill="var(--cg-sage)" />
        </pattern>
      </defs>
      <rect width="100%" height="56" fill="url(#cg-grass)" />
    </svg>
  );
}

/** Home for signed-out visitors. Only real posts are shown; nothing is invented. */
export async function Welcome({ heading = "b" }: { heading?: "a" | "b" }) {
  const supabase = await createClient();
  const [{ data }, tags] = await Promise.all([
    supabase.from("posts_public").select("*").eq("status", "solved").order("upvote_count", { ascending: false }).limit(3),
    getAllTags(),
  ]);
  const solved = await hydratePosts(data ?? []);
  const stickers = [
    ...STICKER_TAGS.map((name) => tags.find((t) => t.name === name)).filter((t): t is Tag => Boolean(t)),
    ...tags.filter((t) => !STICKER_TAGS.includes(t.name)),
  ].slice(0, 6);

  return (
    <main id="main" tabIndex={-1}>
      <section aria-labelledby="welcome-title" className="shopfront -mt-[20px] pt-[20px]">
        <div className="mx-auto w-full max-w-site px-md py-xl sm:px-lg">
        <div className="relative grid items-center gap-lg lg:grid-cols-[45%_minmax(0,1fr)] lg:gap-x-2xl">
          <h1 id="welcome-title" className="w-full max-w-[35rem]">
            <Image src="/brand/logo/common-ground-logo-sticker.svg" alt="Common Ground" width={452} height={406} unoptimized priority className="h-auto w-full" />
          </h1>
          <div>
            <h2 className={`hero-sign ${heading === "a" ? `hero-sign-a ${fredoka.variable}` : ""}`}>Come on in, we&apos;re open!</h2>
            <p className={`hero-sign-sub mt-xs ${heading === "a" ? `hero-sign-a ${fredoka.variable}` : ""}`}>Everyone is welcome</p>
            <p className="mt-md max-w-[34rem]">
              Common Ground is a little repair café for tech. Tell us what&apos;s gone wrong, and someone who&apos;s been
              there will help you sort it.
            </p>
            <p className="mt-sm max-w-[34rem]">
              When something works, we write it up as a guide, so the next person gets sorted even faster.
            </p>
            <div className="mt-lg flex flex-wrap gap-md">
              <Link href="/ask" className={btn.primary}>
                <IconPlus size={18} />
                Ask a question
              </Link>
              <Link href="/discover" className={btn.secondary}>
                Browse fixes
              </Link>
            </div>
            <p className="mt-md">
              New here? <Link href="/sign-up">Create a free account</Link>. Already a member? <Link href="/sign-in">Sign in</Link>.
            </p>
            {stickers.length ? (
              <nav aria-labelledby="stickers-title" className="mt-lg">
                <p id="stickers-title" className="font-semibold">
                  View topics:
                </p>
                <ul className="mt-sm flex flex-wrap gap-x-sm gap-y-md">
                  {stickers.map((t) => (
                    <li key={t.id}>
                      <TagChip name={t.name} href={`/discover?tag=${tagSlug(t.name)}`} />
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </div>
        </div>
        <GrassStrip />
      </section>

      <section aria-labelledby="how-title" className="how-band relative -mt-px">
        <div className="mx-auto w-full max-w-site px-md py-2xl sm:px-lg">
          <h2 id="how-title" className="section-title text-[clamp(2.25rem,3vw+1.5rem,3.5rem)]">
            How it works
          </h2>
          <ol className="mt-xl grid gap-xl md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="note-page">
                <div className="flex items-center gap-md">
                  <span aria-hidden="true" className="note-num flex size-9 shrink-0 items-center justify-center rounded-full font-semibold">
                    {i + 1}
                  </span>
                  <h3 className="text-title">{s.title}</h3>
                </div>
                <p className="mt-md">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <WaveStitch id="cg-wave-sage" fill="var(--cg-sage)" stroke="var(--cg-grass-deep)" />

      <div className="mx-auto w-full max-w-site px-md pb-xl sm:px-lg">
        <section aria-labelledby="solved-title" className="mt-xl">
          <h2 id="solved-title" className="section-title">
            Recently solved
          </h2>
          {solved.length ? (
            <ul className={`mt-lg ${rowList}`}>
              {solved.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} signedIn={false} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-md rounded-sm bg-wood-soft px-lg py-md">
              Nothing has been solved yet. Common Ground is brand new, so your question could be one of the first.
            </p>
          )}
          <p className="mt-lg text-center">
            <Link href={discoverHref({ status: "solved" })} className={btn.secondary}>
              See all fixes
            </Link>
          </p>
        </section>
      </div>

      <div className="mt-2xl">
        <WaveStitch id="cg-wave-blue" fill="var(--cg-cerulean)" stroke="var(--cg-cerulean-deep)" flip />
      </div>
      <section aria-labelledby="closing-title" className="closing-band relative -mt-px">
        <div className="mx-auto flex w-full max-w-site flex-col items-center px-md pt-xl pb-2xl text-center sm:px-lg">
          <h2 id="closing-title" className="section-title">
            Make yourself at home
          </h2>
          <p className="mt-md text-section">Words too small? Colours hard to read?</p>
          <div className="mt-md flex max-w-[55ch] flex-col gap-sm">
            <p>Change them once in Reading settings and the whole site follows.</p>
            <p>You can get around every page with just a keyboard or a screen reader.</p>
            <p>Guides and fixes are free to read, and you don&apos;t even need an account.</p>
          </div>
          <Link href="/settings/reading" className={`${btn.header} mt-lg`}>
            Open Reading settings
          </Link>
        </div>
      </section>
    </main>
  );
}
