"use client";

import { Avatar as BaseAvatar } from "@/components/ui/avatar";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "@/app/actions/auth";
import { IconChevron } from "@/components/ui/icons";

export type HeaderUser = { displayName: string; isAdmin: boolean };

export function accountLinks(user: HeaderUser) {
  return [
    { href: "/profile", label: "Your profile" },
    { href: "/saved", label: "Saved" },
    { href: "/settings/reading", label: "Reading settings" },
    ...(user.isAdmin ? [{ href: "/admin/reports", label: "Admin: reports" }] : []),
  ];
}

export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return <BaseAvatar name={name} size={size === "lg" ? 56 : 36} />;
}

/** Desktop account menu: a disclosure button that shows links and Sign out. */
export function AccountMenu({ user }: { user: HeaderUser }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    function onPointer(e: PointerEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onFocus(e: FocusEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-target items-center gap-sm px-xs font-semibold text-awning-ink"
      >
        <Avatar name={user.displayName} />
        <span className="sr-only">Account menu for </span>
        <span className="max-w-40 truncate">{user.displayName}</span>
        <IconChevron open={open} size={16} />
      </button>
      <div
        id={menuId}
        hidden={!open}
        className="absolute right-0 z-40 mt-sm w-64 overflow-hidden rounded-sm border border-hairline bg-card text-ink shadow-[0_8px_24px_rgb(35_24_21/0.18)]"
      >
        <p className="border-b border-hairline px-md py-sm text-meta text-soil">
          Signed in as <span className="font-semibold text-ink">{user.displayName}</span>
        </p>
        <ul className="py-xs">
          {accountLinks(user).map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex min-h-target items-center px-md font-semibold text-ink no-underline hover:bg-wood hover:underline"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <form action={signOut} className="border-t border-hairline p-sm">
          <button
            type="submit"
            className="flex min-h-target w-full items-center px-sm font-semibold text-sceptre underline underline-offset-4"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
