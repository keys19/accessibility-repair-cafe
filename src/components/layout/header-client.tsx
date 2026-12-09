"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "@/app/actions/auth";
import { IconPlus, IconSearch } from "@/components/ui/icons";
import { AccountMenu, Avatar, accountLinks, type HeaderUser } from "./account-menu";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/groups", label: "Groups" },
  { href: "/guides", label: "Guides" },
  { href: "/insights", label: "Insights" },
] as const;

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function SearchForm({ id }: { id: string }) {
  return (
    <form action="/discover" method="get" role="search" className="flex w-full min-w-0">
      <label htmlFor={id} className="sr-only">
        Search posts and guides
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search posts and guides"
        className="min-h-target w-full min-w-0 rounded-l-sm border border-r-0 border-awning-soil bg-[#fffefa] px-md text-body text-awning-ink placeholder:text-awning-soil"
      />
      <button
        type="submit"
        className="flex min-h-target min-w-target items-center justify-center rounded-r-sm border border-awning-soil bg-[#fffefa] text-awning-soil hover:bg-awning-wood"
      >
        <IconSearch />
        <span className="sr-only">Search</span>
      </button>
    </form>
  );
}

function NavLink({
  href,
  label,
  current,
  onClick,
}: {
  href: string;
  label: string;
  current: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={current ? "page" : undefined}
      className={`flex min-h-target items-center px-sm text-[1.0625rem] text-awning-ink no-underline ${
        current
          ? "font-semibold text-awning-soil underline decoration-2 underline-offset-8"
          : "font-semibold hover:underline hover:decoration-2 hover:underline-offset-8"
      }`}
    >
      {label}
    </Link>
  );
}

export function HeaderClient({ user }: { user: HeaderUser | null }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const desktopSearchId = useId();
  const mobileSearchId = useId();
  const signInHref = `/sign-in?next=${encodeURIComponent(pathname || "/")}`;

  // Close the mobile menu after navigating
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="relative z-30">
      <div className="awning">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-x-md gap-y-sm px-md py-md sm:px-lg xl:gap-x-sm xl:px-lg">
          <Link
            href="/"
            className="mr-auto flex min-h-target items-center gap-sm text-title font-semibold text-awning-soil no-underline xl:mr-0 xl:text-[1.5rem]"
          >
            <span aria-hidden="true" className="block size-8 shrink-0 bg-awning-soil xl:size-10" />
            Common Ground
          </Link>

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-xs">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <NavLink {...link} current={isCurrent(pathname, link.href)} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden min-w-40 max-w-search flex-1 xl:flex">
            <SearchForm id={desktopSearchId} />
          </div>

          <Link
            href="/help"
            aria-current={isCurrent(pathname, "/help") ? "page" : undefined}
            className="hidden min-h-target items-center px-sm font-semibold text-awning-ink no-underline hover:underline xl:flex"
          >
            Help
          </Link>

          <Link
            href="/ask"
            className="hidden min-h-target items-center gap-xs bg-awning-soil px-lg font-semibold text-awning-wood no-underline hover:bg-awning-ink sm:flex"
          >
            <IconPlus size={18} />
            Ask a question
          </Link>

          <div className="hidden xl:block">
            {user ? (
              <AccountMenu user={user} />
            ) : (
              <Link
                href={signInHref}
                className="flex min-h-target items-center px-sm font-semibold text-awning-soil underline underline-offset-4"
              >
                Sign in
              </Link>
            )}
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex min-h-target min-w-target items-center gap-sm rounded-sm border-[1.5px] border-awning-soil bg-[#fffefa] px-md font-semibold text-awning-soil xl:hidden"
          >
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        {/* Mobile menu panel */}
        <div id={menuId} hidden={!menuOpen} className="border-t border-hairline bg-card text-ink xl:hidden">
          <div className="mx-auto flex max-w-site flex-col gap-md px-md py-lg sm:px-lg">
            <SearchForm id={mobileSearchId} />
            <nav aria-label="Main">
              <ul className="flex flex-col">
                {[...NAV_LINKS, { href: "/help", label: "Help" } as const].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                      className={`flex min-h-target items-center px-sm text-ink no-underline aria-[current=page]:font-semibold aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8 ${
                        isCurrent(pathname, link.href) ? "" : "font-semibold"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="flex flex-wrap items-center gap-md border-t border-hairline pt-md">
              <Link
                href="/ask"
                className="flex min-h-target items-center gap-xs bg-awning-soil px-lg font-semibold text-awning-wood no-underline sm:hidden"
              >
                <IconPlus size={18} />
                Ask a question
              </Link>
              {user ? null : (
                <Link href={signInHref} className="flex min-h-target items-center px-sm font-semibold text-sceptre underline underline-offset-4">
                  Sign in
                </Link>
              )}
            </div>
            {user ? (
              <div className="border-t border-hairline pt-md">
                <p className="flex items-center gap-sm font-semibold">
                  <Avatar name={user.displayName} />
                  {user.displayName}
                </p>
                <ul className="mt-sm flex flex-col">
                  {accountLinks(user).map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="flex min-h-target items-center px-sm font-semibold text-ink no-underline hover:underline">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <form action={signOut} className="mt-sm">
                  <button type="submit" className="flex min-h-target items-center px-sm font-semibold text-sceptre underline underline-offset-4">
                    Sign out
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="awning-scallops" />
    </header>
  );
}
