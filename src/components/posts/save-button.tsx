"use client";

import { signInHref, useHerePath } from "@/lib/client/here";
import Link from "next/link";
import { useId, useRef, useState, useTransition } from "react";
import { createFolder, saveItem, setFolderMembership, unsaveItem, type SaveState } from "@/app/actions/engage";
import { IconBookmark, IconClose, IconFolder } from "@/components/ui/icons";
import { btn, input } from "@/components/ui/styles";
import { useToast } from "@/components/ui/toast";

/**
 * Bookmark button. Saving opens the "Save to a folder" dialog
 * (a bottom sheet on phones): folders, New folder, Done, Unsave.
 */
export function SaveButton({
  itemType,
  itemId,
  itemTitle,
  saved: initiallySaved,
  signedIn,
  withLabel = false,
}: {
  itemType: "post" | "guide";
  itemId: string;
  itemTitle: string;
  saved: boolean;
  signedIn: boolean;
  withLabel?: boolean;
}) {
  const here = useHerePath();
  const { toast } = useToast();
  const unsaving = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saved, setSaved] = useState(initiallySaved);
  const [sheet, setSheet] = useState<SaveState | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newFolder, setNewFolder] = useState("");
  const [pending, startTransition] = useTransition();
  const titleId = useId();
  const folderInputId = useId();

  const buttonClass = withLabel ? btn.quiet : `${btn.icon} text-soil hover:text-ink`;

  if (!signedIn) {
    return (
      <Link
        href={signInHref(here)}
        className={`${buttonClass} no-underline`}
        aria-label={withLabel ? undefined : `Save “${itemTitle}”. Sign in first`}
      >
        <IconBookmark size={withLabel ? 16 : 20} />
        {withLabel ? "Save" : null}
      </Link>
    );
  }

  function open() {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const res = await saveItem(itemType, itemId);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setSaved(true);
      setSheet(res.data);
      dialogRef.current?.showModal();
    });
  }

  function toggleFolder(folderId: string, checked: boolean) {
    if (!sheet?.savedItemId) return;
    setSheet({ ...sheet, folders: sheet.folders.map((f) => (f.id === folderId ? { ...f, checked } : f)) });
    const name = sheet.folders.find((f) => f.id === folderId)?.name ?? "folder";
    startTransition(async () => {
      const res = await setFolderMembership(sheet.savedItemId!, folderId, checked);
      if (res.ok) setMessage(checked ? `Added to ${name}.` : `Removed from ${name}.`);
      else {
        setError(res.message);
        setSheet((s) => (s ? { ...s, folders: s.folders.map((f) => (f.id === folderId ? { ...f, checked: !checked } : f)) } : s));
      }
    });
  }

  function addFolder() {
    setError(null);
    startTransition(async () => {
      const res = await createFolder(newFolder, sheet?.savedItemId);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setSheet((s) => (s ? { ...s, folders: [...s.folders, { ...res.data, checked: true }] } : s));
      setNewFolder("");
      setMessage(`Created ${res.data.name} and added this to it.`);
    });
  }

  function unsave() {
    startTransition(async () => {
      const res = await unsaveItem(itemType, itemId);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setSaved(false);
      unsaving.current = true;
      dialogRef.current?.close();
      toast("Removed from Saved.");
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        disabled={pending}
        aria-label={withLabel ? undefined : saved ? `Saved: “${itemTitle}”. Change folders or unsave` : `Save “${itemTitle}”`}
        aria-haspopup="dialog"
        className={buttonClass}
      >
        <IconBookmark filled={saved} size={withLabel ? 16 : 20} />
        {withLabel ? (saved ? "Saved" : "Save") : null}
      </button>
      {error && !sheet ? (
        <p role="alert" className="text-label text-sceptre">
          {error}
        </p>
      ) : null}

      <dialog ref={dialogRef} aria-labelledby={titleId} className="cg-dialog" onClose={() => {
          const folders = sheet?.folders.filter((f) => f.checked).map((f) => f.name) ?? [];
          if (!unsaving.current) toast(folders.length ? `Saved to ${folders.join(", ")}.` : "Saved. Find it in Saved.");
          unsaving.current = false;
          setSheet(null);
        }}>
        {sheet ? (
          <div className="flex flex-col gap-md p-lg">
            <div className="flex items-start justify-between gap-md">
              <h2 id={titleId} className="flex items-center gap-sm text-title">
                <IconBookmark filled />
                Saved to All saved
              </h2>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="-mt-sm -mr-sm inline-flex min-h-target min-w-target items-center justify-center"
              >
                <IconClose />
                <span className="sr-only">Close</span>
              </button>
            </div>

            <fieldset>
              <legend className="font-semibold">Also add to a folder (optional)</legend>
              {sheet.folders.length ? (
                <ul className="mt-sm divide-y divide-hairline border-y border-hairline">
                  {sheet.folders.map((f) => (
                    <li key={f.id}>
                      <label className="flex min-h-target cursor-pointer items-center gap-md py-xs">
                        <input
                          type="checkbox"
                          checked={f.checked}
                          onChange={(e) => toggleFolder(f.id, e.target.checked)}
                          className="size-5 accent-[var(--cg-sceptre)]"
                        />
                        <IconFolder size={18} />
                        <span>{f.name}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-xs text-soil">You don&apos;t have any folders yet. Make one below if you like.</p>
              )}
            </fieldset>

            <div>
              <label htmlFor={folderInputId} className="font-semibold">
                New folder
              </label>
              <div className="mt-sm flex gap-sm">
                <input
                  id={folderInputId}
                  value={newFolder}
                  onChange={(e) => setNewFolder(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addFolder();
                    }
                  }}
                  placeholder="e.g. Banking help"
                  maxLength={60}
                  className={input}
                />
                <button type="button" onClick={addFolder} disabled={pending} className={btn.secondary}>
                  Create
                </button>
              </div>
            </div>

            <p role="status" className="min-h-6 text-soil">
              {message}
            </p>
            {error ? (
              <p role="alert" className="font-semibold text-sceptre">
                {error}
              </p>
            ) : null}

            <button type="button" onClick={() => dialogRef.current?.close()} className={`${btn.primary} w-full`}>
              Done
            </button>
            <button type="button" onClick={unsave} disabled={pending} className={`${btn.text} self-center`}>
              Unsave
            </button>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
