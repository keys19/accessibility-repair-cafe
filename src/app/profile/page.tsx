import type { Metadata } from "next";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { TAG_GROUPS, getAllTags } from "@/lib/data";
import { InterestsForm, ProfileForm, type InterestGroup } from "@/components/settings/profile-forms";
import { pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const profile = await requireProfile("/profile");
  const supabase = await createClient();
  const [{ data: roles }, { data: follows }, tags] = await Promise.all([
    supabase.from("profile_roles").select("role").eq("profile_id", profile.id),
    supabase.from("tag_follows").select("tag_id").eq("profile_id", profile.id),
    getAllTags(),
  ]);

  const groups: InterestGroup[] = TAG_GROUPS.map((g) => ({
    label: g.label,
    tags: tags.filter((t) => t.kind === g.kind).map((t) => ({ id: t.id, name: t.name })),
  })).filter((g) => g.tags.length);

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <h1 className="text-display">Your profile</h1>
      <p className="mt-sm max-w-measure">
        Change your name and how you take part. To change how pages look, go to{" "}
        <Link href="/settings/reading">Reading settings</Link>.
      </p>

      <div className="mt-xl grid gap-xl lg:grid-cols-2">
        <section aria-labelledby="about-title" className="rounded-sm border border-hairline bg-card px-lg py-lg">
          <h2 id="about-title" className="mb-md text-section">
            About you
          </h2>
          <ProfileForm displayName={profile.display_name} roles={(roles ?? []).map((r) => r.role)} />
        </section>

        <section id="interests" aria-labelledby="interests-title" className="scroll-mt-lg rounded-sm border border-hairline bg-card px-lg py-lg">
          <h2 id="interests-title" className="text-section">
            Your interests
          </h2>
          <p className="mt-xs mb-md text-soil">
            We use these to recommend posts on your home page. Only you can see them.
          </p>
          {groups.length ? (
            <InterestsForm groups={groups} followed={(follows ?? []).map((f) => f.tag_id)} />
          ) : (
            <p>There are no tags to pick from yet.</p>
          )}
        </section>
      </div>
    </main>
  );
}
