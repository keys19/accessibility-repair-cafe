import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { resolveReports } from "@/app/actions/admin";
import { SubmitButton } from "@/components/ui/submit-button";
import { pageMain } from "@/components/ui/styles";
import { fullDate, plural, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Reports" };

type Group = {
  key: string;
  type: "post" | "comment";
  id: string;
  reasons: string[];
  count: number;
  firstAt: string;
};

export default async function AdminReportsPage({ searchParams }: PageProps<"/admin/reports">) {
  const profile = await requireProfile("/admin/reports");
  if (!profile.is_admin) notFound();
  const sp = await searchParams;
  const supabase = await createClient();

  const { data: reports } = await supabase
    .from("reports")
    .select("item_type, item_id, reason, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(1000);

  const groups = new Map<string, Group>();
  for (const r of reports ?? []) {
    const key = `${r.item_type}:${r.item_id}`;
    const g = groups.get(key) ?? { key, type: r.item_type, id: r.item_id, reasons: [], count: 0, firstAt: r.created_at };
    g.count += 1;
    if (r.reason?.trim()) g.reasons.push(r.reason.trim());
    groups.set(key, g);
  }
  const list = [...groups.values()].sort((a, b) => b.count - a.count || a.firstAt.localeCompare(b.firstAt));

  const postIds = list.filter((g) => g.type === "post").map((g) => g.id);
  const commentIds = list.filter((g) => g.type === "comment").map((g) => g.id);
  const [{ data: posts }, { data: comments }] = await Promise.all([
    postIds.length
      ? supabase.from("posts").select("id, title, body, author_id, is_hidden, created_at").in("id", postIds)
      : Promise.resolve({ data: [] as never[] }),
    commentIds.length
      ? supabase.from("comments").select("id, post_id, body, author_id, is_hidden, created_at").in("id", commentIds)
      : Promise.resolve({ data: [] as never[] }),
  ]);
  const authorIds = [...new Set([...(posts ?? []), ...(comments ?? [])].map((x) => x.author_id).filter((x): x is string => Boolean(x)))];
  const { data: authors } = authorIds.length
    ? await supabase.from("profiles").select("id, display_name").in("id", authorIds)
    : { data: [] };
  const nameById = new Map((authors ?? []).map((a) => [a.id, a.display_name]));
  const postById = new Map((posts ?? []).map((p) => [p.id, p]));
  const commentById = new Map((comments ?? []).map((c) => [c.id, c]));

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <h1 className="text-display">Reports</h1>
      <p className="mt-sm max-w-measure">
        Posts and replies people have reported. Anything with 5 reports is hidden automatically until you decide.
        Keep it to show it again, or remove it to hide it for good.
      </p>

      {sp.done ? (
        <div role="status" className="mt-lg rounded-sm bg-cerulean-mist px-md py-sm font-semibold">
          <span aria-hidden="true">✓ </span>
          {sp.done === "removed" ? "Removed. It's now hidden from everyone." : "Kept. It's visible again and its reports are closed."}
        </div>
      ) : null}
      {sp.error ? (
        <div role="alert" className="mt-lg rounded-sm border border-sceptre bg-card px-md py-sm font-semibold">
          <span aria-hidden="true">! </span>
          That didn&apos;t save. Check you&apos;re still signed in as an admin and try again.
        </div>
      ) : null}

      <h2 className="mt-xl text-section">
        {list.length ? `${plural(list.length, "item")} waiting` : "Nothing waiting"}
      </h2>
      {list.length === 0 ? (
        <p className="mt-sm">No open reports. You&apos;re all caught up.</p>
      ) : (
        <ul className="mt-md flex flex-col gap-lg">
          {list.map((g) => {
            const post = g.type === "post" ? postById.get(g.id) : undefined;
            const comment = g.type === "comment" ? commentById.get(g.id) : undefined;
            const item = post ?? comment;
            const href = post ? `/posts/${post.id}` : comment ? `/posts/${comment.post_id}#comment-${comment.id}` : null;
            const author = item?.author_id ? nameById.get(item.author_id) ?? "Former member" : "Former member";
            const headingId = `report-${g.key.replace(":", "-")}`;
            return (
              <li key={g.key}>
                <article aria-labelledby={headingId} className="rounded-sm border border-hairline bg-card px-lg py-md">
                  <p className="flex flex-wrap gap-x-md gap-y-xs text-meta text-soil">
                    <span className="font-semibold text-ink">{g.type === "post" ? "Post" : "Reply"}</span>
                    <span>{plural(g.count, "report")}</span>
                    {item?.is_hidden ? <span className="font-semibold text-ink">Hidden now</span> : <span>Still visible</span>}
                    <span>First reported {timeAgo(g.firstAt)}</span>
                  </p>
                  <h3 id={headingId} className="mt-xs text-title">
                    {post ? post.title : comment ? `Reply by ${author}` : "This item has been deleted"}
                  </h3>
                  {item ? (
                    <>
                      <p className="mt-xs text-meta text-soil">
                        By {author} on <time dateTime={item.created_at}>{fullDate(item.created_at)}</time>
                      </p>
                      <blockquote className="mt-sm max-h-60 overflow-auto border-l-4 border-hairline pl-md whitespace-pre-line">
                        {item.body || "(No text)"}
                      </blockquote>
                    </>
                  ) : null}
                  {g.reasons.length ? (
                    <div className="mt-md">
                      <h4 className="font-semibold">Reasons given</h4>
                      <ul className="mt-xs list-disc pl-lg">
                        {g.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="mt-md text-soil">No reasons given.</p>
                  )}
                  <div className="mt-md flex flex-wrap items-center gap-md">
                    <form action={resolveReports.bind(null, g.type, g.id, "approved")}>
                      <SubmitButton variant="secondary" pendingText="Keeping…">
                        Keep it<span className="sr-only">: {post?.title ?? `reply by ${author}`}</span>
                      </SubmitButton>
                    </form>
                    <form action={resolveReports.bind(null, g.type, g.id, "removed")}>
                      <SubmitButton pendingText="Removing…">
                        Remove it<span className="sr-only">: {post?.title ?? `reply by ${author}`}</span>
                      </SubmitButton>
                    </form>
                    {href && !item?.is_hidden ? <Link href={href}>Open in context</Link> : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
