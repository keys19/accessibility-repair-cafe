import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAllTags, getPostCardsByIds } from "@/lib/data";
import { hydrateGuides } from "@/lib/guides";
import { applyFilters, discoverHref, parseFilters, resolveTagRefs, sortCandidates, STATUS_OPTIONS, tagGroups, type Candidate, type SortKey } from "@/lib/discover";
import { plural, timeAgo } from "@/lib/format";
import { createFolderForm, deleteFolder, renameFolder } from "@/app/actions/engage";
import { FilterPanel } from "@/components/discover/filter-panel";
import { SortSelect } from "@/components/discover/sort-select";
import { PostCard, PostListSkeleton, rowList } from "@/components/posts/post-card";
import { GuideCard } from "@/components/guides/guide-card";
import { ConfirmDelete } from "@/components/post-page/confirm-delete";
import { FocusHeading } from "@/components/ui/focus-on-mount";
import { IconBookmark, IconFolder, IconPlus } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import { btn, input } from "@/components/ui/styles";

export const metadata: Metadata = { title: "Saved" };

const SAVED_SORTS: { value: SortKey; label: string }[] = [
  { value: "saved", label: "Recently saved" },
  { value: "upvoted", label: "Most upvoted" },
];

type Show = "all" | "posts" | "guides";

export default async function SavedPage({ searchParams }: PageProps<"/saved">) {
  const sp = await searchParams;
  const profile = await requireProfile("/saved");
  const rawFilters = parseFilters(sp, "saved");
  const show: Show = sp.show === "posts" || sp.show === "guides" ? sp.show : "all";
  const folderParam = typeof sp.folder === "string" ? sp.folder : "";

  const supabase = await createClient();
  const [{ data: items }, { data: folders }, { data: folderLinks }, tags] = await Promise.all([
    supabase.from("saved_items").select("id, item_type, item_id, saved_at").eq("profile_id", profile.id),
    supabase.from("saved_folders").select("id, name").eq("profile_id", profile.id).order("created_at"),
    supabase.from("saved_folder_items").select("folder_id, saved_item_id"),
    getAllTags(),
  ]);
  const filters = resolveTagRefs(rawFilters, tags);
  const folder = (folders ?? []).find((f) => f.id === folderParam) ?? null;
  const myFolderIds = new Set((folders ?? []).map((f) => f.id));
  const links = (folderLinks ?? []).filter((l) => myFolderIds.has(l.folder_id));
  const folderCount = (id: string) => links.filter((l) => l.folder_id === id).length;
  const foldersOfItem = (savedItemId: string) =>
    links.filter((l) => l.saved_item_id === savedItemId).map((l) => (folders ?? []).find((f) => f.id === l.folder_id)?.name).filter(Boolean) as string[];

  let scoped = items ?? [];
  if (folder) {
    const inFolder = new Set(links.filter((l) => l.folder_id === folder.id).map((l) => l.saved_item_id));
    scoped = scoped.filter((i) => inFolder.has(i.id));
  }
  if (show !== "all") scoped = scoped.filter((i) => i.item_type === (show === "posts" ? "post" : "guide"));

  const postIds = scoped.filter((i) => i.item_type === "post").map((i) => i.item_id);
  const guideIds = scoped.filter((i) => i.item_type === "guide").map((i) => i.item_id);
  const [{ data: postRows }, { data: guideRows }] = await Promise.all([
    postIds.length
      ? supabase.from("posts_public").select("id, tag_ids, status, upvote_count, comment_count, created_at").in("id", postIds)
      : Promise.resolve({ data: [] }),
    guideIds.length ? supabase.from("guides").select("*").in("id", guideIds) : Promise.resolve({ data: [] }),
  ]);
  const guides = await hydrateGuides(guideRows ?? []);
  const savedAt = new Map(scoped.map((i) => [`${i.item_type}:${i.item_id}`, i]));

  const candidates: (Candidate & { kind: "post" | "guide" })[] = [
    ...(postRows ?? []).flatMap((p) =>
      p.id
        ? [{
            kind: "post" as const,
            id: p.id,
            tag_ids: p.tag_ids ?? [],
            status: (p.status ?? "open") as "open" | "solved",
            upvote_count: p.upvote_count ?? 0,
            comment_count: p.comment_count ?? 0,
            created_at: p.created_at ?? "",
            updated_at: savedAt.get(`post:${p.id}`)?.saved_at ?? "",
          }]
        : [],
    ),
    ...guides.map((g) => ({
      kind: "guide" as const,
      id: g.id,
      tag_ids: g.tagIds,
      status: "guide" as const,
      upvote_count: g.upvoteCount,
      comment_count: 0,
      created_at: g.createdAt,
      updated_at: savedAt.get(`guide:${g.id}`)?.saved_at ?? "",
    })),
  ];
  const kindOf = new Map(candidates.map((c) => [c.id, c.kind]));
  const filtered = sortCandidates(applyFilters(candidates, filters, tags), filters.sort);
  const matched = new Set<string>();
  for (const set of tagGroups(filters.tags, tags).values()) for (const id of set) matched.add(id);
  const extra = { folder: folder?.id ?? "", show: show === "all" ? "" : show };
  const resultsKey = JSON.stringify([filters, extra]);
  const total = (items ?? []).length;

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site px-md py-xl sm:px-lg">
      <div className="grid gap-x-xl gap-y-lg lg:grid-cols-[220px_260px_minmax(0,1fr)]">
        {/* Folders */}
        <nav aria-label="Saved folders" className="flex flex-col gap-md">
          <h2 className="text-title">Saved</h2>
          <ul className="flex flex-col">
            <li>
              <Link
                href="/saved"
                aria-current={!folder ? "page" : undefined}
                className={`flex min-h-target items-center gap-sm px-sm no-underline ${!folder ? "bg-cerulean font-semibold text-on-cerulean" : "text-ink hover:bg-wood"}`}
              >
                <IconBookmark filled size={18} />
                <span className="flex-1">All saved</span>
                <span className="tabular-nums">{total}</span>
              </Link>
            </li>
            {(folders ?? []).map((f) => (
              <li key={f.id}>
                <Link
                  href={`/saved?folder=${f.id}`}
                  aria-current={folder?.id === f.id ? "page" : undefined}
                  className={`flex min-h-target items-center gap-sm px-sm no-underline ${folder?.id === f.id ? "bg-cerulean font-semibold text-on-cerulean" : "text-ink hover:bg-wood"}`}
                >
                  <IconFolder size={18} />
                  <span className="flex-1">{f.name}</span>
                  <span className="tabular-nums">{folderCount(f.id)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <details className="group">
            <summary className={`${btn.secondary} cursor-pointer list-none`}>
              <IconPlus size={16} />
              New folder
            </summary>
            <form action={createFolderForm} className="mt-sm flex flex-col gap-sm">
              <label htmlFor="new-folder" className="font-semibold">
                Folder name
              </label>
              <input id="new-folder" name="name" required maxLength={60} placeholder="e.g. Banking help" className={input} />
              <SubmitButton pendingText="Creating…" variant="secondary">
                Create folder
              </SubmitButton>
            </form>
          </details>
          <p className="text-meta text-soil">Only you can see your saved posts and folders.</p>
        </nav>

        {/* Filters */}
        <aside aria-label="Filters for saved items" className="lg:col-start-2">
          <FilterPanel
            key={resultsKey}
            tags={tags.map(({ id, name, kind, parent_id }) => ({ id, name, kind, parent_id }))}
            candidates={candidates}
            filters={filters}
            action="/saved"
            extraParams={{ folder: extra.folder }}
            defaultSort="saved"
            statuses={STATUS_OPTIONS.filter((o) => o.value !== "needs")}
            showLabel={(n) => `Show ${plural(n, "item")}`}
            prepend={
              <fieldset className="border-t border-hairline pt-md">
                <legend className="float-left mb-sm w-full font-semibold">Show</legend>
                <div className="clear-both">
                  {(
                    [
                      ["all", "Posts and guides"],
                      ["posts", "Posts only"],
                      ["guides", "Guides only"],
                    ] as const
                  ).map(([v, label]) => (
                    <label key={v} className="flex min-h-target cursor-pointer items-center gap-md">
                      <input type="radio" name="show" value={v === "all" ? "" : v} defaultChecked={show === v} className="size-5 accent-[var(--cg-sceptre)]" />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
            }
          />
          <p className="mt-sm text-meta text-soil">The same filters as Discover, applied to the folder you have open.</p>
        </aside>

        {/* Results */}
        <section data-discover-results aria-labelledby="saved-title" className="flex flex-col gap-md lg:col-start-3">
          <div className="flex flex-wrap items-end justify-between gap-md">
            <h1 id="saved-title" className="text-display">
              {folder ? folder.name : "All saved"}
            </h1>
            <SortSelect
              key={resultsKey}
              filters={filters}
              tags={tags.map(({ id, name, kind, parent_id }) => ({ id, name, kind, parent_id }))}
              options={SAVED_SORTS}
              action="/saved"
              defaultSort="saved"
              extra={extra}
            />
          </div>
          {sp.folder_deleted ? (
            <p role="status" className="rounded-sm bg-cerulean-mist px-md py-sm">
              <span aria-hidden="true">✓ </span>Folder deleted. Everything in it is still in All saved.
            </p>
          ) : null}
          {folder ? (
            <div className="flex flex-wrap items-center gap-md">
              <details>
                <summary className={`${btn.text} cursor-pointer list-none`}>Rename</summary>
                <form action={renameFolder.bind(null, folder.id)} className="mt-sm flex flex-wrap gap-sm">
                  <label htmlFor="rename-folder" className="sr-only">
                    New name for {folder.name}
                  </label>
                  <input id="rename-folder" name="name" defaultValue={folder.name} required maxLength={60} className={`${input} w-auto`} />
                  <SubmitButton pendingText="Saving…" variant="secondary">
                    Save name
                  </SubmitButton>
                </form>
              </details>
              <ConfirmDelete
                compact
                action={deleteFolder.bind(null, folder.id)}
                buttonLabel="Delete folder"
                title={`Delete the folder “${folder.name}”?`}
                body="Deleting a folder keeps the posts and guides in All saved. Only the folder goes."
                confirmLabel="Delete folder"
              />
            </div>
          ) : null}

          <Suspense key={resultsKey} fallback={<PostListSkeleton label="Finding your saved items…" />}>
            <SavedResults
              ids={filtered.map((c) => c.id)}
              kindOf={kindOf}
              guides={guides}
              matched={matched}
              savedAt={savedAt}
              foldersOfItem={foldersOfItem}
              total={total}
              filtersActive={filters.tags.length + filters.hide.length > 0 || filters.status !== "all" || show !== "all"}
              clearHref={discoverHref({ sort: filters.sort }, "/saved", { folder: extra.folder })}
            />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

async function SavedResults({
  ids,
  kindOf,
  guides,
  matched,
  savedAt,
  foldersOfItem,
  total,
  filtersActive,
  clearHref,
}: {
  ids: string[];
  kindOf: Map<string, "post" | "guide">;
  guides: Awaited<ReturnType<typeof hydrateGuides>>;
  matched: Set<string>;
  savedAt: Map<string, { id: string; saved_at: string }>;
  foldersOfItem: (savedItemId: string) => string[];
  total: number;
  filtersActive: boolean;
  clearHref: string;
}) {
  const posts = await getPostCardsByIds(ids.filter((id) => kindOf.get(id) === "post"));
  const postById = new Map(posts.map((p) => [p.id, p]));
  const guideById = new Map(guides.map((g) => [g.id, g]));

  const meta = (kind: "post" | "guide", id: string) => {
    const s = savedAt.get(`${kind}:${id}`);
    if (!s) return null;
    const inFolders = foldersOfItem(s.id);
    return (
      <>
        <span>Saved {timeAgo(s.saved_at)}</span>
        {inFolders.map((name) => (
          <span key={name} className="inline-flex items-center gap-xs">
            <IconFolder size={14} />
            {name}
          </span>
        ))}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-md">
      <FocusHeading className="font-normal text-soil">
        {ids.length === 0 ? "Nothing here yet" : `${plural(ids.length, "item")} ${filtersActive ? (ids.length === 1 ? "matches your filters" : "match your filters") : ""}`}
      </FocusHeading>
      {ids.length === 0 ? (
        <div className="rounded-sm bg-wood-soft px-lg py-xl">
          {total === 0 ? (
            <>
              <h3 className="text-section">You haven&apos;t saved anything yet</h3>
              <p className="mt-sm">
                When a post or guide looks useful, press the bookmark <IconBookmark size={16} className="inline" /> to keep it here.
              </p>
              <Link href="/discover" className={`${btn.primary} mt-md`}>
                Browse Discover
              </Link>
            </>
          ) : (
            <>
              <h3 className="text-section">Nothing matches</h3>
              <p className="mt-sm">Nothing in this folder matches your filters.</p>
              <Link href={clearHref} className={`${btn.secondary} mt-md`}>
                Clear all filters
              </Link>
            </>
          )}
        </div>
      ) : (
        <ul className={rowList}>
          {ids.map((id) => {
            const kind = kindOf.get(id);
            if (kind === "post") {
              const p = postById.get(id);
              return p ? (
                <li key={id}>
                  <PostCard post={p} matched={matched} signedIn extraMeta={meta("post", id)} />
                </li>
              ) : null;
            }
            const g = guideById.get(id);
            return g ? (
              <li key={id}>
                <GuideCard guide={g} matched={matched} signedIn extraMeta={meta("guide", id)} />
              </li>
            ) : null;
          })}
        </ul>
      )}
    </div>
  );
}
