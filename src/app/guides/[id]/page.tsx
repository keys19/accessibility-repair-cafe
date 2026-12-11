import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { hydrateGuides } from "@/lib/guides";
import { getRelatedPosts } from "@/lib/data";
import { discoverHref } from "@/lib/discover";
import { fullDate, timeAgo } from "@/lib/format";
import { decideEdit, deleteGuide } from "@/app/actions/guides";
import { RoleBadge } from "@/components/posts/badges";
import { SaveButton } from "@/components/posts/save-button";
import { UpvoteButton } from "@/components/posts/upvote-button";
import { RelatedSidebar } from "@/components/posts/related-sidebar";
import { ConfirmDelete } from "@/components/post-page/confirm-delete";
import { SuggestEdit } from "@/components/guides/suggest-edit";
import { IconBook, IconCheck, IconClose, IconEdit, IconClock } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn, pageMain } from "@/components/ui/styles";

async function getGuide(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("guides").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: PageProps<"/guides/[id]">): Promise<Metadata> {
  const g = await getGuide((await params).id);
  return { title: g?.title ?? "Guide not found" };
}

export default async function GuidePage({ params, searchParams }: PageProps<"/guides/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const row = await getGuide(id);
  if (!row) notFound();
  const [guide] = await hydrateGuides([row]);
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const isAuthor = Boolean(profile && guide.authorId === profile.id);
  const canDecide = isAuthor || Boolean(profile?.is_admin);

  // RLS returns: all edits for the author/admins, only your own for everyone else.
  const { data: edits } = profile
    ? await supabase.from("guide_edits").select("*").eq("guide_id", id).order("created_at", { ascending: false })
    : { data: [] };
  const editorIds = [...new Set((edits ?? []).map((e) => e.author_id).filter((x): x is string => Boolean(x)))];
  const { data: editors } = editorIds.length
    ? await supabase.from("profiles").select("id, display_name").in("id", editorIds)
    : { data: [] as { id: string; display_name: string }[] };
  const editorName = (eid: string | null) => editors?.find((e) => e.id === eid)?.display_name ?? "Former member";
  const pending = (edits ?? []).filter((e) => e.status === "pending");
  const myPending = pending.filter((e) => e.author_id === profile?.id);

  const { data: source } = guide.sourcePostId
    ? await supabase.from("posts_public").select("id, title").eq("id", guide.sourcePostId).maybeSingle()
    : { data: null };
  const steps = row.body.split("\n");
  const related = (await getRelatedPosts(guide.tagIds)).filter((p) => p.id !== guide.sourcePostId);
  const stepLinks = steps
    .map((line, i) => ({ href: `#step-${i}`, label: line.trim() }))
    .filter((s) => /^\d+[.)]\s/.test(s.label));

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="grid gap-2xl lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="max-w-narrow">
      <nav aria-label="Breadcrumb" className="mb-md text-label">
        <Link href="/guides">Guides</Link>
      </nav>

      {sp.created || sp.edited || sp.edit ? (
        <p role="status" className="mb-md rounded-sm bg-cerulean-mist px-md py-sm font-semibold">
          <span aria-hidden="true">✓ </span>
          {sp.created
            ? "Your guide is published. Thank you for helping the next person."
            : sp.edited
              ? "Your changes are saved."
              : sp.edit === "accepted"
                ? "Suggestion accepted. The guide now uses the new version."
                : "Suggestion rejected. The guide hasn't changed."}
        </p>
      ) : null}

      <article aria-labelledby="guide-title" className="flex flex-col gap-md">
        <p className="inline-flex items-center gap-xs self-start rounded-sm bg-cerulean px-sm py-[2px] text-label text-on-cerulean">
          <IconBook size="1.25em" className="shrink-0" />
          Guide
        </p>
        <h1 id="guide-title" className="text-post-title">
          {guide.title}
        </h1>
        <p className="flex flex-wrap items-center gap-x-sm gap-y-xs text-label">
          <span className="font-semibold">By {guide.authorName}</span>
          <RoleBadge role={guide.authorRole} />
          <span className="ml-xs inline-flex items-center gap-xs font-normal text-soil">
            <IconClock size={14} />
            Updated <time dateTime={guide.updatedAt} title={fullDate(guide.updatedAt)}>{timeAgo(guide.updatedAt)}</time>
          </span>
        </p>
        {guide.tags.length ? (
          <ul className="flex flex-wrap gap-sm" aria-label="Tags">
            {guide.tags.map((t) => (
              <li key={t.id}>
                <Link href={discoverHref({ tags: [t.id] })} className="inline-flex min-h-target items-center rounded-sm bg-wood-soft px-md text-label font-normal text-ink shadow-[inset_0_0_0_1px_var(--cg-hairline)] hover:bg-wood no-underline hover:bg-wood">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {source?.id ? (
          <p className="text-soil">
            From the question: <Link href={`/posts/${source.id}`}>{source.title}</Link>
          </p>
        ) : null}

        <div className="rounded-sm bg-wood-soft px-lg py-xl">
          {steps.map((line, i) => (line.trim() ? <p key={i} id={`step-${i}`} className="prose-plain scroll-mt-lg">{line}</p> : <br key={i} />))}
        </div>

        <div className="flex flex-wrap items-center gap-md border-y border-hairline py-md">
          <UpvoteButton itemType="guide" itemId={guide.id} count={guide.upvoteCount} upvoted={guide.upvoted} signedIn={Boolean(profile)} size="sm" noun="guide" />
          <SaveButton itemType="guide" itemId={guide.id} itemTitle={guide.title} saved={guide.saved} signedIn={Boolean(profile)} withLabel />
          {isAuthor || profile?.is_admin ? (
            <>
              <Link href={`/guides/${guide.id}/edit`} className={btn.secondary}>
                <IconEdit size={16} />
                Edit
              </Link>
              <ConfirmDelete action={deleteGuide.bind(null, guide.id)} title="Delete this guide?" body="The guide and its suggested edits will be deleted. This can't be undone." />
            </>
          ) : null}
        </div>
      </article>

      {canDecide && pending.length ? (
        <section aria-labelledby="pending-title" className="mt-xl">
          <h2 id="pending-title" className="text-section">
            Suggested edits waiting for you ({pending.length})
          </h2>
          <ul className="mt-md flex flex-col gap-md">
            {pending.map((e) => (
              <li key={e.id} className="rounded-sm border border-hairline bg-card px-lg py-md">
                <p className="text-label">
                  <span className="font-semibold">{editorName(e.author_id)}</span>{" "}
                  <span className="font-normal text-soil">suggested this {timeAgo(e.created_at)}</span>
                </p>
                <details className="mt-sm">
                  <summary className="min-h-target cursor-pointer py-sm font-semibold">Read the suggested version</summary>
                  <div className="mt-sm border-l-4 border-cerulean pl-md">
                    <p className="prose-plain">{e.proposed_body}</p>
                  </div>
                </details>
                <div className="mt-sm flex flex-wrap gap-md">
                  <form action={decideEdit.bind(null, e.id, guide.id, "accepted")}>
                    <SubmitButton pendingText="Accepting…">
                      <IconCheck size={16} />
                      Accept<span className="sr-only"> the edit from {editorName(e.author_id)}</span>
                    </SubmitButton>
                  </form>
                  <form action={decideEdit.bind(null, e.id, guide.id, "rejected")}>
                    <SubmitButton variant="secondary" pendingText="Rejecting…">
                      <IconClose size={16} />
                      Reject<span className="sr-only"> the edit from {editorName(e.author_id)}</span>
                    </SubmitButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {profile && !isAuthor ? (
        <section aria-labelledby="suggest-title" className="mt-xl rounded-sm bg-wood-soft px-lg py-lg">
          <h2 id="suggest-title" className="text-section">
            Suggest an edit
          </h2>
          {myPending.length ? (
            <p className="mt-sm">
              You suggested an edit {timeAgo(myPending[0].created_at)}. It&apos;s waiting for the author to look at it.
            </p>
          ) : (
            <>
              <p className="mt-sm">Found a step that&apos;s wrong or out of date? Suggest a better version.</p>
              <details className="mt-sm">
                <summary className={`${btn.secondary} cursor-pointer list-none`}>
                  <IconEdit size={16} />
                  Suggest an edit
                </summary>
                <div className="mt-md">
                  <SuggestEdit guideId={guide.id} currentBody={row.body} />
                </div>
              </details>
            </>
          )}
        </section>
      ) : !profile ? (
        <p className="mt-xl">
          <Link href={`/sign-in?next=/guides/${guide.id}`}>Sign in</Link> to suggest an edit to this guide.
        </p>
      ) : null}
      </div>
      <RelatedSidebar
        steps={stepLinks}
        related={related}
        askHref={`/ask?${guide.tagIds.map((t) => `tag=${t}`).join("&")}`}
      />
      </div>
    </main>
  );
}
