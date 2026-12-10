import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { hydratePosts } from "@/lib/data";
import { plural } from "@/lib/format";
import { joinGroup, leaveGroup } from "@/app/actions/groups";
import { GroupForm } from "@/components/groups/group-form";
import { PostCard, rowList } from "@/components/posts/post-card";
import { IconCheck, IconPlus } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn } from "@/components/ui/styles";

async function getGroup(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("communities").select("*").eq("id", id).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: PageProps<"/groups/[id]">): Promise<Metadata> {
  const g = await getGroup((await params).id);
  return { title: g?.name ?? "Group not found" };
}

export default async function GroupPage({ params, searchParams }: PageProps<"/groups/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const group = await getGroup(id);
  if (!group) notFound();
  const sort = sp.sort === "upvoted" ? "upvoted" : "latest";

  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const [{ count: members }, { data: mine }, { data: rows }] = await Promise.all([
    supabase.from("memberships").select("profile_id", { count: "exact", head: true }).eq("community_id", id),
    profile
      ? supabase.from("memberships").select("community_id").eq("community_id", id).eq("profile_id", profile.id).maybeSingle()
      : Promise.resolve({ data: null }),
    (sort === "upvoted"
      ? supabase.from("posts_public").select("*").eq("community_id", id).order("upvote_count", { ascending: false })
      : supabase.from("posts_public").select("*").eq("community_id", id).order("created_at", { ascending: false })
    ).limit(30),
  ]);
  const isMember = Boolean(mine);
  if (isMember && profile) {
    // Opening the group counts as seeing its new posts.
    await supabase.from("memberships").update({ last_seen_at: new Date().toISOString() }).eq("community_id", id).eq("profile_id", profile.id);
  }
  const posts = await hydratePosts(rows ?? []);
  const rules = (group.rules ?? "").split("\n").map((r) => r.trim()).filter(Boolean);

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site px-md py-xl sm:px-lg">
      <p className="mb-sm">
        <Link href="/groups">All groups</Link>
      </p>
      <div className="grid gap-xl lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-md">
          <h1 className="text-display">{group.name}</h1>
          {group.description ? <p className="max-w-measure">{group.description}</p> : null}
          <p className="flex flex-wrap items-center gap-x-md gap-y-xs text-soil">
            <span>
              {group.type === "local" ? "Local group" : "Topic group"} with {plural(members ?? 0, "member")}
            </span>
            {isMember ? (
              <span className="inline-flex items-center gap-xs rounded-sm bg-wood-soft px-sm py-[2px] text-label text-ink">
                <IconCheck size={16} />
                You&apos;re a member
              </span>
            ) : null}
          </p>
          {!profile ? (
            <Link href={`/sign-in?next=/groups/${id}`} className={`${btn.primary} self-start`}>
              Sign in to join
            </Link>
          ) : !isMember ? (
            <form action={joinGroup.bind(null, id)}>
              <SubmitButton pendingText="Joining…">Join group</SubmitButton>
            </form>
          ) : null}
          <Link
            href={`/ask?group=${id}`}
            className={`${isMember ? btn.primary : btn.secondary} min-h-12 w-full text-title sm:w-auto sm:self-start sm:px-xl`}
          >
            <IconPlus size={20} />
            Ask in this group
          </Link>

          <section aria-labelledby="group-posts" className="mt-lg flex flex-col gap-md">
            <div className="flex flex-wrap items-center justify-between gap-md">
              <h2 id="group-posts" className="text-section">
                Posts
              </h2>
              <nav aria-label="Sort posts">
                <ul className="flex gap-md">
                  {(
                    [
                      ["latest", "Latest"],
                      ["upvoted", "Most upvoted"],
                    ] as const
                  ).map(([v, label]) => (
                    <li key={v}>
                      <Link
                        href={v === "latest" ? `/groups/${id}` : `/groups/${id}?sort=${v}`}
                        aria-current={sort === v ? "page" : undefined}
                        className={`flex min-h-target items-center ${sort === v ? "font-semibold text-ink" : ""}`}
                      >
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            {posts.length ? (
              <ul className={rowList}>
                {posts.map((p) => (
                  <li key={p.id}>
                    <PostCard post={p} signedIn={Boolean(profile)} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-sm bg-wood-soft px-lg py-md">No posts in this group yet. Be the first to ask.</p>
            )}
          </section>
        </div>

        <aside aria-label="About this group" className="flex flex-col gap-lg">
          {group.start_guide ? (
            <section aria-labelledby="start-here" className="rounded-sm bg-wood-soft px-lg py-md">
              <h2 id="start-here" className="text-title font-bold">
                Start here
              </h2>
              <p className="prose-plain mt-sm">{group.start_guide}</p>
            </section>
          ) : null}
          <section aria-labelledby="rules" className="rounded-sm bg-wood-soft px-lg py-md">
            <h2 id="rules" className="text-title font-bold">
              Group rules
            </h2>
            {rules.length ? (
              <ol className="mt-sm flex list-decimal flex-col gap-xs pl-lg">
                {rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
            ) : (
              <p className="mt-sm">
                This group hasn&apos;t added its own rules yet. Common Ground&apos;s basics apply: be kind, keep private
                details private, and only share fixes you&apos;ve tried yourself.
              </p>
            )}
          </section>
          {isMember ? (
            <section aria-labelledby="membership" className="border-t border-hairline pt-md">
              <h2 id="membership" className="text-title font-bold">
                Your membership
              </h2>
              <p className="mt-xs text-soil">Posts from this group show on your home page. You can leave any time.</p>
              <form action={leaveGroup.bind(null, id)} className="mt-sm">
                <SubmitButton variant="secondary" pendingText="Leaving…">
                  Leave group
                </SubmitButton>
              </form>
            </section>
          ) : null}
          {profile?.is_admin ? (
            <details className="rounded-sm bg-wood-soft px-lg py-md">
              <summary className="min-h-target cursor-pointer py-sm font-semibold">Edit this group (admins only)</summary>
              <div className="mt-md">
                <GroupForm
                  group={{
                    id: group.id,
                    name: group.name,
                    type: group.type,
                    description: group.description ?? "",
                    rules: group.rules ?? "",
                    start_guide: group.start_guide ?? "",
                  }}
                />
              </div>
            </details>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
