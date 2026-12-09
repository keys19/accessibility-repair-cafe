"use client";

/* eslint-disable @next/next/no-img-element -- local preview of a file the user just picked */
import { useId, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TextField } from "@/components/ui/field";
import { btn } from "@/components/ui/styles";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

/**
 * Optional screenshot: uploads straight to the `screenshots` bucket in the user's own folder.
 * A short description is required once a picture is added.
 */
export function ScreenshotField({
  userId,
  initialUrl,
  initialAlt,
  altError,
}: {
  userId: string;
  initialUrl: string | null;
  initialAlt: string;
  altError?: string;
}) {
  const [url, setUrl] = useState<string | null>(initialUrl);
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileId = useId();

  async function upload(file: File) {
    setError(null);
    if (!TYPES.includes(file.type)) return setError("That file isn't a picture we can use. Choose a PNG, JPG, WebP or GIF.");
    if (file.size > MAX_BYTES) return setError("That picture is bigger than 5 MB. Try a smaller screenshot, or crop it first.");
    setBusy(true);
    setStatus("Uploading your screenshot…");
    const ext = file.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const supabase = createClient();
    const { error: upErr } = await supabase.storage.from("screenshots").upload(path, file, { contentType: file.type, upsert: false });
    setBusy(false);
    if (upErr) {
      setStatus("");
      return setError("The screenshot didn't upload. Check your connection and try again.");
    }
    const { data } = supabase.storage.from("screenshots").getPublicUrl(path);
    setUrl(data.publicUrl);
    setStatus("Screenshot added. Now describe it in a few words below.");
  }

  return (
    <fieldset>
      <legend className="float-left w-full text-title">
        Add a screenshot <span className="font-normal text-soil">(optional)</span>
      </legend>
      <div className="clear-both flex flex-col gap-md pt-xs">
        <p className="text-soil">
          A picture of your screen can help people see what you see. Don&apos;t include passwords, bank details or
          anything private.
        </p>
        <input type="hidden" name="screenshot_url" value={url ?? ""} />
        {url ? (
          <div className="flex flex-col gap-md">
            <img src={url} alt="" className="max-h-80 w-auto self-start rounded-sm border border-hairline" />
            <div>
              <button type="button" className={btn.text} onClick={() => { setUrl(null); setStatus("Screenshot removed."); }}>
                Remove screenshot
              </button>
            </div>
            <TextField
              id="screenshot_alt"
              name="screenshot_alt"
              label="Describe the screenshot"
              hint="A short sentence for people who can't see it, e.g. “Settings screen with Font size set to the largest”."
              maxLength={300}
              required
              defaultValue={initialAlt}
              error={altError}
            />
          </div>
        ) : (
          <div>
            <label htmlFor={fileId} className="font-semibold">
              Choose a picture
            </label>
            <span id={`${fileId}-hint`} className="mt-xs block text-soil">
              PNG, JPG, WebP or GIF, up to 5 MB.
            </span>
            <input
              id={fileId}
              type="file"
              accept={TYPES.join(",")}
              disabled={busy}
              aria-describedby={`${fileId}-hint`}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f);
              }}
              className="mt-sm block min-h-target w-full border border-control bg-card p-sm file:mr-md file:min-h-[36px] file:rounded-sm file:border-[1.5px] file:border-ink file:bg-card file:px-md file:font-semibold file:text-ink"
            />
          </div>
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
