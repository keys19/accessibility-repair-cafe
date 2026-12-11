import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAllTags } from "@/lib/data";
import { GuideForm } from "@/components/guides/guide-form";
import { pageMain } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Edit guide" };

export default async function EditGuidePage({ params }: PageProps<"/guides/[id]/edit">) {
  const { id } = await params;
  const profile = await requireProfile(`/guides/${id}/edit`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: guide } = await supabase.from("guides").select("*").eq("id", id).maybeSingle();
  if (!guide || (guide.author_id !== profile.id && !profile.is_admin)) notFound();
  const [{ data: gt }, tags] = await Promise.all([supabase.from("guide_tags").select("tag_id").eq("guide_id", id), getAllTags()]);
  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="max-w-narrow">
      <p className="mb-sm">
        <Link href={`/guides/${id}`}>Back to the guide</Link>
      </p>
      <h1 className="text-display">Edit guide</h1>
      <div className="mt-lg">
        <GuideForm
          mode="edit"
          tags={tags.map(({ id, name, kind, parent_id }) => ({ id, name, kind, parent_id }))}
          initial={{ guideId: guide.id, title: guide.title, body: guide.body, tagIds: (gt ?? []).map((t) => t.tag_id) }}
        />
      </div>
      </div>
    </main>
  );
}
