import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCommunities } from "@/lib/data";
import { getCurrentProfile } from "@/lib/auth";
import { plural } from "@/lib/format";
import { joinGroup, leaveGroup } from "@/app/actions/groups";
import { GroupForm } from "@/components/groups/group-form";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Groups" };

export default async function GroupsPage() {
  const supabase = await createClient();
  const [communities, profile, { data: members }, { data: postRows }] = await Promise.all([
    getCommunities(),
    getCurrentProfile(),
    supabase.from("memberships").select("community_id, profile_id"),
    supabase.from("posts_public").select("community_id").not("community_id", "is", null),
  ]);
  const memberCount = (id: string) => (members ?? []).filter((m) => m.community_id === id).length;
  const postCount = (id: string) => (postRows ?? []).filter((p) => p.community_id === id).length;
  const joined = new Set((members ?? []).filter((m) => m.profile_id === profile?.id).map((m) => m.community_id));
  const kinds = [
    { type: "topic", label: "Topics and devices" },
    { type: "local", label: "Local groups" },
  ] as const;

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site px-md py-xl sm:px-lg">
      <h1 className="text-display">Groups</h1>
      <p className="mt-sm max-w-measure">
        Groups bring together people with the same device, need or area. Join one to see its posts first on your home
        page.
      </p>

      {kinds.map(({ type, label }) => {
        const list = communities.filter((c) => c.type === type);
        if (!list.length) return null;
        return (
          <section key={type} aria-labelledby={`kind-${type}`} className="mt-xl">
            <h2 id={`kind-${type}`} className="text-section">
              {label}
            </h2>
            <ul className="mt-md grid gap-md md:grid-cols-2">
              {list.map((c) => (
                <li key={c.id} className="flex flex-col gap-sm rounded-sm border border-hairline bg-card px-lg py-lg">
                  <h3 className="text-title">
                    <Link href={`/groups/${c.id}`} className="text-ink no-underline hover:underline">
                      {c.name}
                    </Link>
                  </h3>
                  {c.description ? <p>{c.description}</p> : null}
                  <p className="text-meta text-soil">
                    {plural(memberCount(c.id), "member")} · {plural(postCount(c.id), "post")}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-md pt-sm">
                    {!profile ? (
                      <Link href={`/sign-in?next=/groups/${c.id}`} className={btn.secondary}>
                        Sign in to join
                      </Link>
                    ) : joined.has(c.id) ? (
                      <>
                        <span className="font-semibold">
                          <span aria-hidden="true">✓ </span>You&apos;re a member
                        </span>
                        <form action={leaveGroup.bind(null, c.id)}>
                          <SubmitButton variant="text" pendingText="Leaving…">
                            Leave<span className="sr-only"> {c.name}</span>
                          </SubmitButton>
                        </form>
                      </>
                    ) : (
                      <form action={joinGroup.bind(null, c.id)}>
                        <SubmitButton variant="secondary" pendingText="Joining…">
                          Join group<span className="sr-only">: {c.name}</span>
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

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
    </main>
  );
}
