import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAllTags, getCommunities } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { plural } from "@/lib/format";
import { joinGroup } from "@/app/actions/groups";
import { IconCheck } from "@/components/ui/icons";
import { GroupFilter } from "@/components/groups/group-filter";
import { GroupForm } from "@/components/groups/group-form";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn, pageBody } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Groups" };

export default async function GroupsPage() {
  const supabase = await createClient();
  const [communities, tags, profile, { data: members }, { data: postRows }] = await Promise.all([
    getCommunities(),
    getAllTags(),
    getCurrentProfile(),
    supabase.from("memberships").select("community_id, profile_id"),
    supabase.from("posts_public").select("community_id").not("community_id", "is", null),
  ]);
  const memberCount = (id: string) => (members ?? []).filter((m) => m.community_id === id).length;
  const postCount = (id: string) => (postRows ?? []).filter((p) => p.community_id === id).length;
  const joined = new Set((members ?? []).filter((m) => m.profile_id === profile?.id).map((m) => m.community_id));
  const areaOf = new Map(tags.map((t) => [t.id, t.name]));
  const counts = {
    all: communities.length,
    topic: communities.filter((c) => c.type === "topic").length,
    local: communities.filter((c) => c.type === "local").length,
  };

  return (
    <main id="main" tabIndex={-1}>
      <PageHeader
        title="Groups"
        summary={[
          "Meet people who use the same device, have the same needs or live nearby.",
          "Join a group and its posts show up first on your home page.",
        ]}
      />
      <div className={pageBody}>

      {communities.length ? (
        <div>
          <GroupFilter counts={counts}>
            {communities.map((c) => {
              const area = c.place_tag_id ? areaOf.get(c.place_tag_id) : null;
              return (
                <li key={c.id} data-type={c.type} className="group post-card">
                  <div className="flex h-full flex-col gap-sm px-lg py-lg">
                  <span aria-hidden="true" className="notice-num flex size-14 items-center justify-center rounded-sm bg-cerulean text-on-cerulean">
                    {c.name.trim().charAt(0).toUpperCase()}
                  </span>
                  <p className="section-label mt-xs text-left">
                    {c.type === "local" ? "Local" : "Topic"}
                    {area ? <span className="tracking-normal normal-case">, {area}</span> : null}
                  </p>
                  <h2 className="text-title">
                    <Link href={`/groups/${c.id}`} className="text-ink no-underline group-focus-within:underline group-hover:underline">
                      {c.name}
                    </Link>
                  </h2>
                  {c.description ? <p>{c.description}</p> : null}
                  <p className="text-meta text-soil">
                    {plural(memberCount(c.id), "member")}, {plural(postCount(c.id), "post")}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-md pt-sm">
                    {!profile ? (
                      <Link href={`/sign-in?next=/groups/${c.id}`} className={btn.secondary}>
                        Sign in to join
                      </Link>
                    ) : joined.has(c.id) ? (
                      <span className="inline-flex min-h-target items-center gap-xs font-semibold">
                        <IconCheck size={18} />
                        You&apos;re a member
                      </span>
                    ) : (
                      <form action={joinGroup.bind(null, c.id)}>
                        <SubmitButton variant="secondary" pendingText="Joining…">
                          Join group<span className="sr-only">: {c.name}</span>
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                  </div>
                </li>
              );
            })}
          </GroupFilter>
        </div>
      ) : null}

      {!communities.length ? <p className="mt-lg rounded-sm bg-wood-soft px-lg py-md">There are no groups yet.</p> : null}

      {profile?.is_admin ? (
        <section aria-labelledby="new-group" className="mt-2xl max-w-narrow rounded-sm bg-wood-soft px-lg py-lg">
          <h2 id="new-group" className="text-section">
            Create a group (admins only)
          </h2>
          <div className="mt-md">
            <GroupForm />
          </div>
        </section>
      ) : null}
      </div>
    </main>
  );
}
