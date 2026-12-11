import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserId } from "@/lib/auth";
import { getAllTags, getCommunities, getRelatedPosts, type MemberRole } from "@/lib/data";
import { discoverHref } from "@/lib/discover";
import { readImages } from "@/lib/images";
import { fullDate, plural, timeAgo } from "@/lib/format";
import { RoleBadge } from "@/components/posts/badges";
import { SaveButton } from "@/components/posts/save-button";
import { UpvoteButton } from "@/components/posts/upvote-button";
import { RelatedSidebar } from "@/components/posts/related-sidebar";
import { CommentForm, OpenReplyLink } from "@/components/post-page/comment-form";
import { CommentThread, type CommentView } from "@/components/post-page/comment-thread";
import { BackToResults } from "@/components/post-page/back-to-results";
import { ConfirmDelete } from "@/components/post-page/confirm-delete";
import { ReportButton } from "@/components/post-page/report-button";
import { StatusToggle } from "@/components/post-page/status-toggle";
import { LiveStatusBadge } from "@/components/post-page/live-status-badge";
import { ViewCounter } from "@/components/post-page/view-counter";
import { deletePost } from "@/app/actions/posts";
import { Avatar } from "@/components/ui/avatar";
import { IconBook, IconChat, IconCheck, IconEdit, IconImage, IconClock, IconEye } from "@/components/ui/icons";
import { btn, pageMain } from "@/components/ui/styles";

// Fix comes first: it's what most people are here for.
const SECTIONS = [
  { value: "fix", label: "Fix", about: "Steps that fixed it for someone. The ones most people say worked come first." },
  { value: "talk", label: "Talk", about: "Questions back, “me too”, and what people have tried." },
  { value: "resources", label: "Resources", about: "Links, guides and videos that help." },
] as const;
type SectionValue = (typeof SECTIONS)[number]["value"];

async function getPost(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("posts_public").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: PageProps<"/posts/[id]">): Promise<Metadata> {
  const post = await getPost((await params).id);
  return { title: post?.title ?? "Post not found" };
}

export default async function PostPage({ params, searchParams }: PageProps<"/posts/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const post = await getPost(id);
  if (!post?.id) notFound();

  const supabase = await createClient();
  const userId = await getUserId();
  const signedIn = Boolean(userId);
  const [tags, communities, related, { data: commentRows }, { data: guide }] = await Promise.all([
    getAllTags(),
    getCommunities(),
    getRelatedPosts(post.tag_ids ?? [], post.id),
    supabase.from("comments_public").select("*").eq("post_id", post.id).order("created_at"),
    supabase.from("guides").select("id, title").eq("source_post_id", post.id).limit(1).maybeSingle(),
  ]);
  const comments = (commentRows ?? []).filter((c) => c.id);
  const commentIds = comments.map((c) => c.id!);
  const authorIds = [
    ...new Set([post.author_id, ...comments.map((c) => c.author_id)].filter((x): x is string => Boolean(x))),
  ];

  const [{ data: roles }, { data: myVotes }, { data: mySave }] = await Promise.all([
    authorIds.length
      ? supabase.from("profile_roles").select("profile_id, role").in("profile_id", authorIds)
      : Promise.resolve({ data: [] as { profile_id: string; role: MemberRole }[] }),
    userId
      ? supabase.from("upvotes").select("item_type, item_id").eq("profile_id", userId).in("item_id", [post.id, ...commentIds])
      : Promise.resolve({ data: [] as { item_type: string; item_id: string }[] }),
    userId
      ? supabase.from("saved_items").select("id").eq("profile_id", userId).eq("item_type", "post").eq("item_id", post.id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const roleOf = new Map<string, string>();
  for (const r of roles ?? []) if (!roleOf.has(r.profile_id)) roleOf.set(r.profile_id, r.role);
  const voted = new Set((myVotes ?? []).map((v) => `${v.item_type}:${v.item_id}`));

  const views: CommentView[] = comments.map((c) => ({
    id: c.id!,
    parentId: c.parent_id,
    section: c.section ?? "talk",
    body: c.body ?? "",
    authorName: c.author_name ?? "Former member",
    authorRole: c.author_id ? roleOf.get(c.author_id) ?? null : null,
    isAsker: Boolean(c.author_id && post.author_id && c.author_id === post.author_id),
    isMine: Boolean(c.is_mine),
    upvoteCount: c.upvote_count ?? 0,
    upvoted: voted.has(`comment:${c.id}`),
    createdAt: c.created_at ?? "",
  }));
  // A reply shows in the tab of the reply it answers, so follow-ups stay with their fix.
  const byId = new Map(views.map((v) => [v.id, v]));
  const rootOf = (v: CommentView) => {
    let cur = v;
    for (let i = 0; i < 50 && cur.parentId && byId.has(cur.parentId); i++) cur = byId.get(cur.parentId)!;
    return cur;
  };
  const tabOf = new Map(views.map((v) => [v.id, rootOf(v).section as SectionValue]));
  const roots = views.filter((v) => rootOf(v) === v);
  const fixes = roots.filter((v) => v.section === "fix");
  // Tab counts: Fix and Resources count only real fixes and resources; Talk counts every message there.
  const counts: Record<SectionValue, number> = {
    fix: fixes.length,
    talk: views.filter((v) => tabOf.get(v.id) === "talk").length,
    resources: roots.filter((v) => v.section === "resources").length,
  };
  const fix = post.answer_id ? views.find((v) => v.id === post.answer_id) : undefined;

  // Open on the tab that has something: the chosen fix, then fixes, then talk, then resources.
  const requested = SECTIONS.find((s) => s.value === sp.section)?.value;
  const section: SectionValue =
    requested ??
    (fix ? tabOf.get(fix.id) ?? "fix" : counts.fix ? "fix" : counts.talk ? "talk" : counts.resources ? "resources" : "fix");
  const inSection = views.filter((v) => tabOf.get(v.id) === section);

  const postTags = tags.filter((t) => (post.tag_ids ?? []).includes(t.id));
  const community = communities.find((c) => c.id === post.community_id);
  const isMine = Boolean(post.is_mine);
  const status = (post.status ?? "open") as "open" | "solved";
  const deleteThis = deletePost.bind(null, post.id);
  const authorName = post.author_name ?? "Former member";
  // Pictures come from posts_public.images; posts from before that keep their single screenshot
  const listed = readImages(post.images);
  const images =
    listed.length || !post.screenshot_url ? listed : [{ url: post.screenshot_url, alt: post.screenshot_alt ?? "" }];

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="grid gap-2xl lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="max-w-narrow">
      <ViewCounter postId={post.id} />

      <nav aria-label="Breadcrumb" className="mb-lg">
        <ol className="flex flex-wrap items-center gap-x-sm text-meta text-soil">
          <li>
            <BackToResults />
          </li>
          {community ? (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/groups/${community.id}`} className="text-soil hover:text-ink">
                  {community.name}
                </Link>
              </li>
            </>
          ) : null}
        </ol>
      </nav>

      {sp.posted || sp.edited ? (
        <div role="status" className="mb-lg flex gap-sm rounded-sm bg-cerulean-mist px-md py-sm">
          <IconCheck className="mt-[3px] shrink-0" />
          <div>
            <p className="font-semibold">{sp.posted ? "Your question is posted." : "Your changes are saved."}</p>
            {sp.posted ? <p>People who&apos;ve had the same problem can now find it and reply. Replies show up below.</p> : null}
            {sp.images === "failed" ? (
              <p className="font-semibold">Your pictures didn&apos;t save. Choose Edit to add them again.</p>
            ) : null}
          </div>
        </div>
      ) : null}

      {sp.error === "delete" ? (
        <div role="alert" className="mb-lg rounded-sm border border-sceptre bg-card px-md py-sm font-semibold">
          We couldn&apos;t delete this post. Please try again.
        </div>
      ) : null}

      <article aria-labelledby="post-title">
        <div className="flex flex-wrap items-center gap-sm">
          <LiveStatusBadge status={status} />
          {post.type && post.type !== "question" ? (
            <span className="text-meta text-soil">{post.type === "discussion" ? "Discussion" : "Feature request"}</span>
          ) : null}
        </div>
        <h1 id="post-title" className="mt-sm text-post-title text-balance">
          {post.title}
        </h1>
        <div className="mt-md flex items-center gap-sm">
          <Avatar name={authorName} anonymous={authorName === "Anonymous"} />
          <p className="flex flex-wrap items-center gap-x-md gap-y-xs">
            <span className="font-semibold">{authorName}</span>
            <RoleBadge role={post.author_id ? roleOf.get(post.author_id) ?? null : null} />
            <span className="inline-flex items-center gap-xs text-meta text-soil">
              <IconClock size={14} />
              Asked <time dateTime={post.created_at ?? ""} title={fullDate(post.created_at ?? "")}>{timeAgo(post.created_at ?? "")}</time>
            </span>
            <span className="inline-flex items-center gap-xs text-meta text-soil">
              <IconEye size={14} />
              {plural(post.view_count ?? 0, "view")}
            </span>
          </p>
        </div>

        {post.body ? <div className="prose-plain mt-lg text-body">{post.body}</div> : null}

        {images.length ? (
          <ul aria-label={images.length > 1 ? `${images.length} screenshots` : "Screenshot"} className={`mt-lg grid gap-md ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {images.map((img, i) => (
              <li key={img.url}>
                <figure className="flex h-full max-w-full flex-col rounded-sm bg-wood-soft p-sm">
                  <Image
                    src={img.url}
                    alt={img.alt || "Screenshot from the person asking"}
                    width={1200}
                    height={900}
                    sizes={images.length > 1 ? "(max-width: 640px) 100vw, 384px" : "(max-width: 768px) 100vw, 768px"}
                    className={`${images.length > 1 ? "h-56" : "h-[min(480px,60vh)]"} w-auto max-w-full self-start rounded-sm object-contain`}
                  />
                  <figcaption className="mt-auto flex flex-wrap items-center justify-between gap-x-md px-xs pt-sm text-meta text-soil">
                    <span>{img.alt || "Screenshot"}</span>
                    <a href={img.url} className={btn.quiet}>
                      <IconImage size={16} />
                      Full size<span className="sr-only"> screenshot {images.length > 1 ? i + 1 : ""}</span>
                    </a>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        ) : null}

        {postTags.length ? (
          <div className="mt-lg">
            <h2 className="sr-only">Tags</h2>
            <ul className="flex flex-wrap gap-x-xs" aria-label="Tags">
              {postTags.map((t) => (
                <li key={t.id}>
                  <Link href={discoverHref({ tags: [t.id] })} className="group inline-flex min-h-target items-center no-underline">
                    <span className="rounded-sm bg-wood-soft px-sm py-[2px] text-label font-normal text-ink shadow-[inset_0_0_0_1px_var(--cg-hairline)] transition-colors duration-150 group-hover:bg-wood">
                      {t.name}
                    </span>
                    <span className="sr-only">: see more posts with this tag</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {/* Row 1: quiet actions on the post itself */}
        <div className="mt-lg flex flex-wrap items-center gap-x-xs gap-y-sm border-t border-hairline pt-md">
          <UpvoteButton itemType="post" itemId={post.id} count={post.upvote_count ?? 0} upvoted={voted.has(`post:${post.id}`)} signedIn={signedIn} />
          <SaveButton itemType="post" itemId={post.id} itemTitle={post.title ?? ""} saved={Boolean(mySave)} signedIn={signedIn} withLabel />
          {isMine ? (
            <>
              <Link href={`/posts/${post.id}/edit`} className={btn.quiet}>
                <IconEdit size={16} />
                Edit
              </Link>
              {status === "solved" ? <StatusToggle postId={post.id} status={status} fixAuthor={fix?.authorName ?? null} /> : null}
              <span className="ml-auto">
                <ConfirmDelete
                  compact
                  action={deleteThis}
                  title="Delete this post?"
                  body="The post and all its replies will be deleted. This can't be undone."
                />
              </span>
            </>
          ) : (
            <span className="ml-auto">
              <ReportButton itemType="post" itemId={post.id} signedIn={signedIn} compact />
            </span>
          )}
        </div>

        {/* Row 2: one button for each kind of reply. One main action, the rest outlined. */}
        <div className="mt-md flex flex-wrap items-center gap-sm">
          {isMine ? (
            status === "open" ? (
              <StatusToggle postId={post.id} status={status} fixAuthor={fix?.authorName ?? null} primary />
            ) : null
          ) : (
            <OpenReplyLink kind="fix" className={btn.primary}>
              <IconCheck size={20} />
              Share a fix
            </OpenReplyLink>
          )}
          <OpenReplyLink kind="talk" className={btn.secondary}>
            <IconChat size={18} />
            Reply in Talk
          </OpenReplyLink>
          <OpenReplyLink kind="resources" className={btn.secondary}>
            <IconBook size={18} />
            Share a link
          </OpenReplyLink>
        </div>
        {isMine && status === "open" && counts.fix ? (
          <p className="mt-sm text-meta text-soil">
            Did a reply fix it? Press <span className="font-semibold text-ink">Mark as the fix</span> on that reply, so the next
            person sees it first.
          </p>
        ) : null}

        {guide ? (
          <p className="mt-lg flex items-center gap-sm rounded-sm bg-wood-soft px-md py-sm">
            <IconBook className="shrink-0" />
            <span>
              This became a guide: <Link href={`/guides/${guide.id}`}>{guide.title}</Link>
            </span>
          </p>
        ) : isMine && status === "solved" ? (
          <div className="mt-lg flex flex-wrap items-center gap-x-md gap-y-xs rounded-sm bg-wood-soft px-md py-sm">
            <IconBook className="shrink-0" />
            <span className="flex-1">Help the next person by turning the fix into a step-by-step guide.</span>
            <Link href={`/guides/new?from=${post.id}`} className={btn.quiet}>
              Write a guide
            </Link>
          </div>
        ) : null}
      </article>

      <section id="replies" aria-labelledby="replies-heading" className="mt-2xl scroll-mt-lg">
        <div className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-xs">
          <h2 id="replies-heading" className="text-section">
            {views.length ? plural(views.length, "reply", "replies") : "Replies"}
          </h2>
          {fix ? (
            <p className="flex items-center gap-xs text-meta text-soil">
              <IconCheck size={16} /> Has a chosen fix
            </p>
          ) : null}
        </div>

        <nav aria-label="Reply sections" className="mt-md">
          <ul className="grid grid-cols-3 border-b border-hairline">
            {SECTIONS.map((s) => {
              const current = s.value === section;
              return (
                <li key={s.value}>
                  <Link
                    href={`?section=${s.value}#replies`}
                    scroll={false}
                    aria-current={current ? "page" : undefined}
                    className={`-mb-px flex min-h-12 items-center justify-center gap-sm border-b-[3px] px-xs no-underline transition-colors duration-150 ${
                      current ? "border-sceptre font-semibold text-ink" : "border-transparent text-soil hover:border-hairline hover:text-ink"
                    }`}
                  >
                    {s.label}
                    <span
                      aria-hidden="true"
                      className={`min-w-6 rounded-sm px-[6px] text-center text-meta tabular-nums ${current ? "bg-wood" : "bg-wood-soft"}`}
                    >
                      {counts[s.value]}
                    </span>
                    <span className="sr-only">
                      , {s.value === "fix" ? plural(counts.fix, "fix", "fixes") : s.value === "resources" ? plural(counts.resources, "resource") : plural(counts.talk, "message")}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className="mt-sm text-meta text-soil">{SECTIONS.find((s) => s.value === section)?.about}</p>

        <div className="mt-lg">
          {inSection.length ? (
            <CommentThread
              comments={inSection}
              postId={post.id}
              answerId={post.answer_id}
              canMarkFix={isMine}
              signedIn={signedIn}
              sortByVotes={section === "fix"}
            />
          ) : (
            <div className="flex flex-col items-center gap-sm rounded-sm bg-wood-soft px-lg py-xl text-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-card text-soil">
                {section === "fix" ? <IconCheck /> : section === "resources" ? <IconBook /> : <IconChat />}
              </span>
              <p className="font-semibold">
                {section === "fix" ? "No fixes yet" : section === "resources" ? "No resources yet" : "No messages yet"}
              </p>
              <p className="max-w-measure text-soil">
                {section === "fix"
                  ? "If you've solved this on your own device, the steps you took could help."
                  : section === "resources"
                    ? "Know a good guide, video or help page about this?"
                    : "Ask a question back, or say if you have the same problem."}
              </p>
              {signedIn && !(isMine && section === "fix") ? (
                <OpenReplyLink kind={section} className={`${btn.secondary} mt-xs`}>
                  {section === "fix" ? "Share a fix" : section === "resources" ? "Share a link" : "Write a message"}
                </OpenReplyLink>
              ) : null}
            </div>
          )}
        </div>

        <div id="reply-form" tabIndex={-1} className="mt-xl scroll-mt-lg border-t border-hairline pt-lg">
          <h2 className="sr-only">Write a reply</h2>
          <CommentForm postId={post.id} section={section} signedIn={signedIn} />
        </div>
      </section>
      </div>
      <RelatedSidebar
        guide={guide}
        related={related}
        askHref={`/ask?${postTags.map((t) => `tag=${t.id}`).join("&")}`}
      />
      </div>
    </main>
  );
}
