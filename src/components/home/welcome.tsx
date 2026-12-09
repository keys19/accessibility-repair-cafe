import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { hydratePosts } from "@/lib/data";
import { PostCard, rowList } from "@/components/posts/post-card";
import { IconPlus } from "@/components/ui/icons";
import { btn } from "@/components/ui/styles";

const STEPS = [
  {
    title: "Ask in your own words",
    body: "Say what's going wrong the way you'd say it out loud. You don't need to know the technical name for it.",
  },
  {
    title: "People who've fixed it reply",
    body: "Answers come from people who've had the same problem on the same kind of device, not from a help desk.",
  },
  {
    title: "The fix stays findable",
    body: "When something works, it's marked as the fix, so the next person with the same problem finds it straight away.",
  },
];

/** Home for signed-out visitors. Only real posts are shown; nothing is invented. */
export async function Welcome() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts_public")
    .select("*")
    .eq("status", "solved")
    .order("upvote_count", { ascending: false })
    .limit(3);
  const solved = await hydratePosts(data ?? []);

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site px-md py-xl sm:px-lg">
      <section aria-labelledby="welcome-title" className="max-w-measure">
        <h1 id="welcome-title" className="text-display">
          Fixes for everyday tech, from people who&apos;ve been there
        </h1>
        <p className="mt-md text-title font-normal text-soil">
          Common Ground is a free help forum for disabled people, older adults and anyone new to tech. Ask about your
          phone, computer, apps or assistive tech, and get help from people who&apos;ve already fixed the same thing.
        </p>
        <div className="mt-lg flex flex-wrap gap-md">
          <Link href="/ask" className={btn.primary}>
            <IconPlus size={18} />
            Ask a question
          </Link>
          <Link href="/discover" className={btn.secondary}>
            Browse questions and fixes
          </Link>
        </div>
        <p className="mt-md">
          New here? <Link href="/sign-up">Create a free account</Link>. Already a member? <Link href="/sign-in">Sign in</Link>.
        </p>
      </section>

      <section aria-labelledby="how-title" className="mt-2xl">
        <h2 id="how-title" className="text-section">
          How it works
        </h2>
        <ol className="mt-lg grid gap-xl md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-md border-t border-hairline pt-md md:flex-col md:gap-sm">
              <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-wood font-semibold text-ink">
                {i + 1}
              </span>
              <div>
                <h3 className="text-title">{s.title}</h3>
                <p className="mt-xs text-soil">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="solved-title" className="mt-2xl">
        <h2 id="solved-title" className="text-section">
          Recently solved
        </h2>
        {solved.length ? (
          <ul className={`mt-md ${rowList}`}>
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
      </section>

      <section aria-labelledby="promise-title" className="mt-2xl rounded-sm bg-wood-soft px-lg py-lg">
        <h2 id="promise-title" className="text-section">
          Our promises
        </h2>
        <ul className="mt-md flex list-disc flex-col gap-sm pl-lg">
          <li>You can ask in your own words. Nobody expects you to diagnose the problem first.</li>
          <li>Fixes and guides are open and free for everyone to use.</li>
          <li>Every page works with a keyboard, a screen reader and large text. Change how pages look in <Link href="/settings/reading">Reading settings</Link>.</li>
        </ul>
      </section>
    </main>
  );
}
