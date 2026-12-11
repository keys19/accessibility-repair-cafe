import type { Metadata } from "next";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAllTags } from "@/lib/data";
import { GuideForm } from "@/components/guides/guide-form";
import { pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Write a guide" };

export default async function NewGuidePage({ searchParams }: PageProps<"/guides/new">) {
  const sp = await searchParams;
  const from = typeof sp.from === "string" && /^[0-9a-f-]{36}$/i.test(sp.from) ? sp.from : null;
  await requireProfile(from ? `/guides/new?from=${from}` : "/guides/new");
  const supabase = await createClient();
  const tags = await getAllTags();

  let title = "";
  let body = "";
  let tagIds: string[] = [];
  let sourceTitle: string | null = null;
  if (from) {
    const { data: post } = await supabase.from("posts_public").select("title, answer_id, tag_ids").eq("id", from).maybeSingle();
    if (post) {
      sourceTitle = post.title;
      title = post.title ? `How to fix: ${post.title}`.slice(0, 200) : "";
      tagIds = post.tag_ids ?? [];
      if (post.answer_id) {
        const { data: fix } = await supabase.from("comments_public").select("body").eq("id", post.answer_id).maybeSingle();
        body = fix?.body ?? "";
      }
    }
  }

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="max-w-narrow">
      <h1 className="text-display">Write a guide</h1>
      <p className="mt-sm max-w-measure">
        A guide turns a fix into clear steps the next person can follow. Others can suggest improvements, and you decide
        what to accept.
      </p>
      {sourceTitle ? (
        <p className="mt-sm rounded-sm bg-cerulean-mist px-md py-sm">
          Starting from the question <Link href={`/posts/${from}`}>{sourceTitle}</Link>. We&apos;ve copied in the fix and tags.
        </p>
      ) : null}
      <div className="mt-lg">
        <GuideForm
          mode="new"
          tags={tags.map(({ id, name, kind, parent_id }) => ({ id, name, kind, parent_id }))}
          initial={{ sourcePostId: from, title, body, tagIds }}
        />
      </div>
      </div>
    </main>
  );
}
