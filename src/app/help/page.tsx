import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { pageBody } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Help" };

const SECTIONS: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "what",
    title: "What is Common Ground?",
    body: (
      <p>
        A place to get help with everyday tech problems from people who&apos;ve already fixed the same thing. It&apos;s
        free, and the fixes stay here for the next person who needs them.
      </p>
    ),
  },
  {
    id: "find",
    title: "Find a fix someone has already shared",
    body: (
      <>
        <p>
          Go to <Link href="/discover">Discover</Link> and type what&apos;s wrong in your own words, like
          &ldquo;text too small in banking app&rdquo;.
        </p>
        <p>
          Use the filters to narrow it down by your device, the topic, or who the fix helps. Posts marked{" "}
          <strong>Solved</strong> have a reply that fixed it, shown at the top of the post under &ldquo;The fix&rdquo;.
        </p>
        <p>
          <Link href="/guides">Guides</Link> are step-by-step fixes that people have written up from solved posts.
        </p>
      </>
    ),
  },
  {
    id: "ask",
    title: "Ask a question",
    body: (
      <>
        <p>
          Press <Link href="/ask">Ask a question</Link>. Describe the problem the way you&apos;d say it out loud. You
          don&apos;t need technical words.
        </p>
        <p>It helps to say which phone or computer you use, what you were trying to do, and what happened instead.</p>
        <p>
          You can add up to 4 screenshots: choose them, drag them onto the box, or paste one you&apos;ve copied. For each
          one, we&apos;ll ask for a short description so people using screen readers can follow along too.
        </p>
        <p>
          You can post anonymously. Your name won&apos;t show to other people, but admins can still see who posted if a
          post is reported.
        </p>
      </>
    ),
  },
  {
    id: "answer",
    title: "Reply and help someone",
    body: (
      <>
        <p>Each post has three places to reply:</p>
        <ul className="list-disc pl-lg">
          <li>
            <strong>Fix</strong>: steps that solved it for you.
          </li>
          <li>
            <strong>Talk</strong>: questions, ideas and &ldquo;me too&rdquo;.
          </li>
          <li>
            <strong>Resources</strong>: links to official help pages, videos or apps.
          </li>
        </ul>
        <p>When a reply fixes the problem, the person who asked can mark it as the fix. The post then shows as Solved.</p>
      </>
    ),
  },
  {
    id: "save",
    title: "Save posts for later",
    body: (
      <p>
        Press <strong>Save</strong> on any post or guide. You&apos;ll find it in <Link href="/saved">Saved</Link>, where
        you can sort things into folders.
      </p>
    ),
  },
  {
    id: "reading",
    title: "Make pages easier to read",
    body: (
      <>
        <p>
          In <Link href="/settings/reading">Reading settings</Link> you can make text bigger, change the font, add more
          space between lines, use high contrast or a dark background, and turn off movement. You don&apos;t need an
          account.
        </p>
        <p>Your browser&apos;s own zoom also works on every page.</p>
      </>
    ),
  },
  {
    id: "account",
    title: "Signing in",
    body: (
      <>
        <p>
          There&apos;s no password. The quickest way is <strong>Continue with Google</strong>, if you have a Google or
          Gmail account. The first time, we&apos;ll ask what name you want others to see. It doesn&apos;t have to be your
          real name.
        </p>
        <p>
          Or type your email and we&apos;ll send you a link. Open the link in the same browser to sign in. It works once
          and stops working after an hour.
        </p>
        <p>
          If the email doesn&apos;t arrive within a few minutes, check your spam or junk folder, then ask for a new link.
        </p>
      </>
    ),
  },
  {
    id: "safety",
    title: "Staying safe",
    body: (
      <>
        <p>
          Never share passwords, PINs, bank details or codes sent to your phone, in a post, a reply or a screenshot. No
          one here will ever need them to help you.
        </p>
        <p>
          If something looks wrong, unkind or like a scam, press <strong>Report</strong> on it. Admins check every
          report. Posts with several reports are hidden until an admin looks at them.
        </p>
      </>
    ),
  },
];

export default function HelpPage() {
  return (
    <main id="main" tabIndex={-1}>
      <PageHeader title="Help" summary={["How to find fixes, ask for help and get the most out of Common Ground."]} />
      <div className={pageBody}>
      <div className="grid gap-xl lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-labelledby="help-contents" className="self-start lg:sticky lg:top-lg">
          <h2 id="help-contents" className="text-title font-bold">
            On this page
          </h2>
          <ul className="mt-sm flex flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex min-h-target items-center">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex max-w-measure flex-col gap-xl">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="prose-plain scroll-mt-lg">
              <h2 id={`${s.id}-title`} className="text-section">
                {s.title}
              </h2>
              <div className="mt-sm flex flex-col gap-sm">{s.body}</div>
            </section>
          ))}
          <section aria-labelledby="stuck-title" className="rounded-sm bg-wood-soft px-lg py-md">
            <h2 id="stuck-title" className="text-title font-bold">
              Still stuck?
            </h2>
            <p className="mt-xs">
              Ask the community. Someone may have had the same problem.{" "}
              <Link href="/ask">Ask a question</Link>
            </p>
          </section>
        </div>
      </div>
      </div>
    </main>
  );
}
