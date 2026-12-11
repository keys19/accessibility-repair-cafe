import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAllTags, getCommunities, hydratePosts, type Tag } from "@/lib/data";
import { discoverHref } from "@/lib/discover";
import { daysAgoIso, plural } from "@/lib/format";
import { joinGroup } from "@/app/actions/groups";
import type { CurrentProfile } from "@/lib/auth";
import { PostCard, rowList } from "@/components/posts/post-card";
import { StatusBadge } from "@/components/posts/badges";
import { IconBookmark, IconEdit, IconUp, IconPlus } from "@/components/ui/icons";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn, emptyState, tab as tabStyle, tabItem, tabList, pageBody } from "@/components/ui/styles";

const TABS = [
  { value: "latest", label: "Latest" },
  { value: "upvoted", label: "Most upvoted" },
  { value: "unanswered", label: "Unanswered" },
] as const;
type TabKey = (typeof TABS)[number]["value"];

function GroupInitial({ name, dark }: { name: string; dark?: boolean }) {
  return (
    <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-sm font-semibold ${dark ? "bg-soil text-wood" : "bg-cerulean text-on-cerulean"}`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export async function SignedInHome({ profile, tab, limit }: { profile: CurrentProfile; tab: TabKey; limit: number }) {
  const supabase = await createClient();
  const [communities, tags, { data: memberships }, { data: follows }, { count: savedCount }, { data: allMembers }] = await Promise.all([
    getCommunities(),
    getAllTags(),
    supabase.from("memberships").select("community_id, last_seen_at").eq("profile_id", profile.id),
    supabase.from("tag_follows").select("tag_id").eq("profile_id", profile.id),
    supabase.from("saved_items").select("id", { count: "exact", head: true }).eq("profile_id", profile.id),
    supabase.from("memberships").select("community_id"),
  ]);
  const tagById = new Map(tags.map((t) => [t.id, t]));
  const myGroups = (memberships ?? [])
    .map((m) => ({ ...m, community: communities.find((c) => c.id === m.community_id) }))
    .filter((m): m is typeof m & { community: NonNullable<typeof m.community> } => Boolean(m.community));
  const groupIds = myGroups.map((g) => g.community_id);
  const interests = (follows ?? []).map((f) => tagById.get(f.tag_id)).filter((t): t is Tag => Boolean(t));

  // "N new" per group since you last opened it
  const newCounts = new Map<string, number>();
  await Promise.all(
    myGroups.map(async (g) => {
      const { count } = await supabase
        .from("posts_public")
        .select("id", { count: "exact", head: true })
        .eq("community_id", g.community_id)
        .gt("created_at", g.last_seen_at);
      newCounts.set(g.community_id, count ?? 0);
    }),
  );
  const totalNew = [...newCounts.values()].reduce((a, b) => a + b, 0);

  // Feed: posts from your groups (or everyone, if you haven't joined any)
  let feedQuery = supabase.from("posts_public").select("*");
  if (groupIds.length) feedQuery = feedQuery.in("community_id", groupIds);
  if (tab === "unanswered") feedQuery = feedQuery.eq("comment_count", 0).eq("status", "open");
  feedQuery =
    tab === "upvoted"
      ? feedQuery.order("upvote_count", { ascending: false }).order("created_at", { ascending: false })
      : feedQuery.order("created_at", { ascending: false });
  const { data: feedRows } = await feedQuery.limit(limit + 1);
  const hasMore = (feedRows ?? []).length > limit;
  const feed = await hydratePosts((feedRows ?? []).slice(0, limit));

  // Recommended for you: posts that share your interests (not your own)
  const interestIds = interests.map((t) => t.id);
  let recQuery = supabase.from("posts_public").select("*").eq("is_mine", false);
  if (interestIds.length) recQuery = recQuery.overlaps("tag_ids", interestIds);
  else recQuery = recQuery.gte("created_at", daysAgoIso(7));
  const { data: recRows } = await recQuery.order("upvote_count", { ascending: false }).limit(3);
  const recommended = (recRows ?? []).filter((r) => r.id).map((r) => {
    const shared = (r.tag_ids ?? []).filter((id) => interestIds.includes(id)).map((id) => tagById.get(id)?.name).filter(Boolean);
    return {
      id: r.id!,
      title: r.title ?? "",
      status: (r.status ?? "open") as "open" | "solved",
      upvotes: r.upvote_count ?? 0,
      reason: shared.length ? `${shared.slice(0, 2).join(" and ")}, like your interests` : "Popular this week",
    };
  });

  // A group you might like: the one with the most members you haven't joined
  const memberCount = new Map<string, number>();
  for (const m of allMembers ?? []) memberCount.set(m.community_id, (memberCount.get(m.community_id) ?? 0) + 1);
  const suggestion = communities
    .filter((c) => !groupIds.includes(c.id))
    .sort((a, b) => (memberCount.get(b.id) ?? 0) - (memberCount.get(a.id) ?? 0))[0];

  const tabHref = (t: TabKey) => (t === "latest" ? "/" : `/?tab=${t}`);

  return (
    <main id="main" tabIndex={-1}>
      <PageHeader
        title={profile.display_name?.trim() ? `Welcome back, ${profile.display_name.trim()}!` : "Welcome back!"}
        summary={[
          groupIds.length
            ? totalNew
              ? `${plural(totalNew, "new post")} since your last visit`
              : "No new posts since your last visit"
            : "Join a group to see its posts here first.",
        ]}
      />
      <div className={pageBody}>
      <div className="grid gap-xl lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_300px]">
        {/* Feed (first in reading order) */}
        <section aria-labelledby="feed-title" className="flex flex-col gap-md lg:col-start-2 lg:row-start-1">
          <h2 id="feed-title" className="text-section">
            {groupIds.length ? "From your groups" : "Latest from everyone"}
          </h2>
          <nav aria-label="Feed">
            <ul className={tabList}>
              {TABS.map((t) => (
                <li key={t.value} className={tabItem}>
                  <Link
                    href={tabHref(t.value)}
                    aria-current={tab === t.value ? "page" : undefined}
                    className={tabStyle(tab === t.value)}
                  >
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {feed.length ? (
            <ul className={rowList}>
              {feed.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} signedIn />
                </li>
              ))}
            </ul>
          ) : (
            <div className={emptyState}>
              <p>
                {tab === "unanswered"
                  ? "Every open question here has at least one reply. Nice work, everyone."
                  : "No posts here yet."}
              </p>
              <Link href="/ask" className={`${btn.primary} mt-md`}>
                Ask a question
              </Link>
            </div>
          )}
          {hasMore ? (
            <Link href={`${tabHref(tab)}${tab === "latest" ? "?" : "&"}limit=${limit + 10}`} scroll={false} className={`${btn.secondary} self-center`}>
              Load more posts
            </Link>
          ) : null}
        </section>

        {/* Left rail */}
        <aside aria-label="Your groups and interests" className="flex flex-col gap-lg lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="groups-title">
            <h2 id="groups-title" className="text-title font-bold">
              Your groups
            </h2>
            {myGroups.length ? (
              <ul className="mt-sm flex flex-col">
                {myGroups.map((g, i) => (
                  <li key={g.community_id}>
                    <Link href={`/groups/${g.community_id}`} className="flex min-h-target items-center gap-sm text-ink no-underline hover:underline">
                      <GroupInitial name={g.community.name} dark={i % 2 === 1} />
                      <span className="flex-1 font-semibold">{g.community.name}</span>
                      {newCounts.get(g.community_id) ? (
                        <span className="rounded-sm bg-sceptre px-sm text-label text-on-dark">{newCounts.get(g.community_id)} new</span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-sm text-soil">You haven&apos;t joined any groups yet.</p>
            )}
            <Link href="/groups" className={`${btn.secondary} mt-sm w-full`}>
              <IconPlus size={18} />
              Find more groups
            </Link>
          </section>

          <Link href="/saved" className="flex min-h-target items-center gap-sm border-y border-hairline py-sm font-semibold text-ink no-underline hover:underline">
            <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-sm bg-wood-soft">
              <IconBookmark filled size={14} />
            </span>
            <span className="flex-1">Saved</span>
            <span className="tabular-nums text-soil">{savedCount ?? 0}</span>
          </Link>

          <section aria-labelledby="interests-title">
            <div className="flex items-center justify-between gap-sm">
              <h2 id="interests-title" className="text-title font-bold">
                Your interests
              </h2>
              <Link href="/profile#interests" className={btn.quiet}>
                <IconEdit size={14} />
                Edit<span className="sr-only"> your interests</span>
              </Link>
            </div>
            <p className="mt-xs text-meta text-soil">Used to pick your recommendations. Only you can see these.</p>
            {interests.length ? (
              <ul className="mt-sm flex flex-wrap gap-xs">
                {interests.map((t) => (
                  <li key={t.id} className="rounded-sm bg-cerulean px-sm py-[2px] text-label text-on-cerulean">
                    {t.name}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-sm">
                <Link href="/profile#interests">Pick a few interests</Link> to get better recommendations.
              </p>
            )}
          </section>
        </aside>

        {/* Right rail */}
        <aside aria-label="Suggestions" className="flex flex-col gap-lg lg:col-start-2 xl:col-start-3 xl:row-start-1">
          <section aria-labelledby="rec-title" className="rounded-sm bg-wood-soft px-lg py-md">
            <h2 id="rec-title" className="text-title font-bold">
              Recommended for you
            </h2>
            {recommended.length ? (
              <ul className="mt-sm divide-y divide-hairline">
                {recommended.map((r) => (
                  <li key={r.id} className="flex flex-col gap-xs py-sm">
                    <Link href={`/posts/${r.id}`} className="font-semibold text-ink no-underline hover:underline">
                      {r.title}
                    </Link>
                    <p className="text-meta text-soil">Because: {r.reason}</p>
                    <p className="flex items-center gap-sm text-label">
                      <StatusBadge status={r.status} />
                      <span className="inline-flex items-center gap-xs">
                        <IconUp size={14} />
                        {r.upvotes}
                        <span className="sr-only"> upvotes</span>
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-sm text-soil">
                Nothing to recommend yet. {interests.length ? "Check back as more people post." : "Pick some interests and we'll suggest posts."}
              </p>
            )}
            <Link href={discoverHref({ tags: interestIds })} className={`${btn.quiet} -ml-sm mt-xs`}>
              See all in Discover
            </Link>
          </section>

          {suggestion ? (
            <section aria-labelledby="suggest-title" className="rounded-sm bg-wood-soft px-lg py-md">
              <h2 id="suggest-title" className="text-title font-bold">
                A group you might like
              </h2>
              <p className="mt-sm font-semibold">
                <Link href={`/groups/${suggestion.id}`}>{suggestion.name}</Link>
              </p>
              {suggestion.description ? <p className="text-meta text-soil">{suggestion.description}</p> : null}
              <p className="text-meta text-soil">{plural(memberCount.get(suggestion.id) ?? 0, "member")}</p>
              <form action={joinGroup.bind(null, suggestion.id)} className="mt-sm">
                <SubmitButton variant="secondary" pendingText="Joining…">
                  Join group<span className="sr-only">: {suggestion.name}</span>
                </SubmitButton>
              </form>
            </section>
          ) : null}
        </aside>
      </div>
      </div>
    </main>
  );
}
