"use client";

/* eslint-disable @next/next/no-img-element -- local preview of a file the user just picked */
import { useEffect, useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { MAX_IMAGES, storagePath, type PostImage } from "@/lib/images";
import { TextField } from "@/components/ui/field";
import { IconImage, IconTrash } from "@/components/ui/icons";
import { btn } from "@/components/ui/styles";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

type Item = PostImage & { key: string; fresh: boolean };

/**
 * Optional screenshots, up to four. Add them with the "Choose pictures" button,
 * by dragging files onto the box, or by pasting a copied screenshot.
 * Each one uploads straight to the `screenshots` bucket in the user's own folder
 * and needs a short description before the post can be saved.
 */
export function ScreenshotField({
  userId,
  initial,
  values,
  errors,
}: {
  userId: string;
  initial: PostImage[];
  /** Descriptions typed before a failed save, in order */
  values?: string[];
  /** Error per image, by position: "image_alt_0", "image_alt_1"… */
  errors: Record<string, string>;
}) {
  const [items, setItems] = useState<Item[]>(() =>
    initial.slice(0, MAX_IMAGES).map((img, i) => ({ ...img, alt: values?.[i] ?? img.alt, key: img.url, fresh: false })),
  );
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(0);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const hintId = useId();
  const room = MAX_IMAGES - items.length - uploading;

  async function uploadOne(file: File): Promise<Item | string> {
    if (!TYPES.includes(file.type)) return `“${file.name}” isn't a picture we can use. Choose a PNG, JPG, WebP or GIF.`;
    if (file.size > MAX_BYTES) return `“${file.name}” is bigger than 5 MB. Try a smaller screenshot, or crop it first.`;
    const ext = file.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const supabase = createClient();
    const { error: upErr } = await supabase.storage.from("screenshots").upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) return `“${file.name}” didn't upload. Check your connection and try again.`;
    const { data } = supabase.storage.from("screenshots").getPublicUrl(path);
    return { url: data.publicUrl, alt: "", key: path, fresh: true };
  }

  async function add(files: File[]) {
    setError(null);
    if (!files.length) return;
    const take = files.slice(0, Math.max(room, 0));
    const problems: string[] = [];
    if (files.length > take.length) {
      problems.push(
        room <= 0
          ? `You can add up to ${MAX_IMAGES} pictures. Remove one to add another.`
          : `You can add up to ${MAX_IMAGES} pictures, so only the first ${take.length} ${take.length === 1 ? "was" : "were"} added.`,
      );
    }
    if (!take.length) return setError(problems.join(" "));
    setUploading((n) => n + take.length);
    setStatus(take.length === 1 ? "Uploading your picture…" : `Uploading ${take.length} pictures…`);
    const results = await Promise.all(take.map(uploadOne));
    setUploading((n) => n - take.length);
    const added = results.filter((r): r is Item => typeof r !== "string");
    problems.unshift(...results.filter((r): r is string => typeof r === "string"));
    setItems((prev) => [...prev, ...added].slice(0, MAX_IMAGES));
    setStatus(
      added.length
        ? `${added.length === 1 ? "Picture" : `${added.length} pictures`} added. Now describe ${added.length === 1 ? "it" : "each one"} in a few words below.`
        : "",
    );
    if (problems.length) setError(problems.join(" "));
  }

  function remove(i: number) {
    const item = items[i];
    setItems((prev) => prev.filter((_, j) => j !== i));
    setStatus(`Picture ${i + 1} removed.`);
    setError(null);
    // A picture uploaded just now and never saved: tidy the file away. Saved ones are removed when the post is saved.
    if (item?.fresh) {
      const path = storagePath(item.url);
      if (path) void createClient().storage.from("screenshots").remove([path]);
    }
    // The "Add more pictures" button may only reappear on the next render
    setTimeout(() => chooseRef.current?.focus(), 0);
  }

  // Paste a copied screenshot anywhere in this form (Ctrl+V or Cmd+V)
  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const form = zoneRef.current?.closest("form");
      if (!form || !(e.target instanceof Node) || !form.contains(e.target)) return;
      const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;
      e.preventDefault();
      void add(files);
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  return (
    <fieldset>
      <legend className="float-left w-full text-title">
        Add screenshots <span className="font-normal text-soil">(optional)</span>
      </legend>
      <div ref={zoneRef} className="clear-both flex flex-col gap-md pt-xs">
        <p className="text-soil">
          Pictures of your screen help people see what you see. Up to {MAX_IMAGES}. Don&apos;t include passwords, bank
          details or anything private.
        </p>

        {items.length ? (
          <ol className="flex flex-col gap-lg">
            {items.map((item, i) => (
              <li key={item.key} className="flex flex-col gap-sm rounded-sm border border-hairline bg-card p-md sm:flex-row sm:items-start sm:gap-md">
                <input type="hidden" name="image_url" value={item.url} />
                <img src={item.url} alt="" className="max-h-40 w-auto self-start rounded-sm border border-hairline sm:w-40 sm:object-contain" />
                <div className="flex min-w-0 flex-1 flex-col gap-xs">
                  <TextField
                    id={`image_alt_${i}`}
                    name="image_alt"
                    label={items.length > 1 ? `Describe picture ${i + 1}` : "Describe the picture"}
                    hint="A short sentence for people who can't see it, e.g. “Settings screen with Font size set to the largest”."
                    maxLength={300}
                    required
                    value={item.alt}
                    onChange={(e) => {
                      const alt = e.target.value;
                      setItems((prev) => prev.map((p, j) => (j === i ? { ...p, alt } : p)));
                    }}
                    error={errors[`image_alt_${i}`]}
                  />
                  <div>
                    <button type="button" className={btn.danger} onClick={() => remove(i)}>
                      <IconTrash size={16} />
                      Remove<span className="sr-only"> picture {i + 1}</span>
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        ) : null}

        {room > 0 || uploading ? (
          <div
            onDragOver={(e) => {
              if (![...e.dataTransfer.types].includes("Files")) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
              setDragging(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void add([...e.dataTransfer.files]);
            }}
            className={`flex flex-col items-center gap-sm rounded-sm border-2 border-dashed px-lg py-lg text-center transition-colors duration-150 ${
              dragging ? "border-ink bg-cerulean-mist" : "border-control bg-wood-soft"
            }`}
          >
            <IconImage size={28} className="text-soil" />
            <p className="font-semibold">{dragging ? "Drop to add your pictures" : "Drag pictures here, or paste a screenshot"}</p>
            <button
              ref={chooseRef}
              type="button"
              className={btn.secondary}
              aria-describedby={hintId}
              disabled={room <= 0}
              onClick={() => fileRef.current?.click()}
            >
              {items.length ? "Add more pictures" : "Choose pictures"}
            </button>
            <p id={hintId} className="text-meta text-soil">
              PNG, JPG, WebP or GIF, up to 5 MB each.{" "}
              {items.length ? `${room} more ${room === 1 ? "picture" : "pictures"} allowed.` : `Up to ${MAX_IMAGES} pictures.`}
            </p>
            <input
              ref={fileRef}
              type="file"
              accept={TYPES.join(",")}
              multiple
              hidden
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                void add(files);
              }}
            />
          </div>
        ) : (
          <p className="text-soil">
            You&apos;ve added {MAX_IMAGES} pictures, the most a post can have. Remove one to add a different picture.
          </p>
        )}

        <p role="status" className="text-soil">
          {status}
        </p>
        {error ? (
          <p role="alert" className="font-semibold text-sceptre">
            {error}
          </p>
        ) : null}
      </div>
    </fieldset>
  );
}
