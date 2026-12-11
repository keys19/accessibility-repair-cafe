import type { Metadata } from "next";
import { requireProfile } from "@/lib/auth";
import { getAllTags, getCommunities } from "@/lib/data";
import { AskForm } from "@/components/ask/ask-form";
import { pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Ask a question" };

export default async function AskPage({ searchParams }: PageProps<"/ask">) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) for (const x of Array.isArray(v) ? v : v ? [v] : []) qs.append(k, x);
  const profile = await requireProfile(`/ask${qs.size ? `?${qs}` : ""}`);
  const [tags, communities] = await Promise.all([getAllTags(), getCommunities()]);

  const ids = new Set(tags.map((t) => t.id));
  const prefilled = (Array.isArray(sp.tag) ? sp.tag : sp.tag ? [sp.tag] : []).filter((t) => ids.has(t));
  const title = typeof sp.title === "string" ? sp.title.slice(0, 200) : "";
  const groupId = typeof sp.group === "string" && communities.some((c) => c.id === sp.group) ? sp.group : null;

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="max-w-narrow">
      <h1 className="text-display">Ask a question</h1>
      <p className="mt-sm max-w-measure">
        Describe the problem in your own words. You don&apos;t need to know what&apos;s causing it: people who&apos;ve had
        the same problem will help work it out.
      </p>
      {prefilled.length ? (
        <p className="mt-sm rounded-sm bg-cerulean-mist px-md py-sm">
          We&apos;ve filled in the tags from your search. Change them if they&apos;re not right.
        </p>
      ) : null}
      <div className="mt-lg">
        <AskForm
          mode="ask"
          userId={profile.id}
          tags={tags.map(({ id, name, kind, parent_id }) => ({ id, name, kind, parent_id }))}
          communities={communities.map(({ id, name }) => ({ id, name }))}
          initial={{
            title,
            body: "",
            tagIds: prefilled,
            communityId: groupId,
            isAnonymous: false,
            screenshotUrl: null,
            screenshotAlt: "",
          }}
        />
      </div>
      </div>
    </main>
  );
}
