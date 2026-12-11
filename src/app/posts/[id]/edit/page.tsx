import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAllTags, getCommunities } from "@/lib/data";
import { AskForm } from "@/components/ask/ask-form";
import { pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Edit your post" };

export default async function EditPostPage({ params }: PageProps<"/posts/[id]/edit">) {
  const { id } = await params;
  const profile = await requireProfile(`/posts/${id}/edit`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  // Authors can read their own raw post (RLS), which includes the anonymous flag.
  const { data: post } = await supabase.from("posts").select("*").eq("id", id).eq("author_id", profile.id).maybeSingle();
  if (!post) notFound();
  const [{ data: postTags }, { data: imageRows }, tags, communities] = await Promise.all([
    supabase.from("post_tags").select("tag_id").eq("post_id", id),
    // Authors can read their own post's images (RLS)
    supabase.from("post_images").select("url, alt").eq("post_id", id).order("position"),
    getAllTags(),
    getCommunities(),
  ]);

  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="max-w-narrow">
      <p className="mb-sm">
        <Link href={`/posts/${id}`}>Back to your post</Link>
      </p>
      <h1 className="text-display">Edit your post</h1>
      <div className="mt-lg">
        <AskForm
          mode="edit"
          userId={profile.id}
          tags={tags.map(({ id, name, kind, parent_id }) => ({ id, name, kind, parent_id }))}
          communities={communities.map(({ id, name }) => ({ id, name }))}
          initial={{
            postId: post.id,
            title: post.title,
            body: post.body,
            tagIds: (postTags ?? []).map((t) => t.tag_id),
            communityId: post.community_id,
            isAnonymous: post.is_anonymous,
            images: imageRows ?? [],
          }}
        />
      </div>
      </div>
    </main>
  );
}
