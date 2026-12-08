"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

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

function SearchIcon() {
  return (
    <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

function SearchForm({ id }: { id: string }) {
  return (
    <form action="/search" method="get" role="search" className="flex w-full min-w-0">
      <label htmlFor={id} className="sr-only">
        Search posts and guides
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search posts and guides"
        className="min-h-target w-full min-w-0 border border-r-0 border-soil bg-card px-md text-body text-ink placeholder:text-soil"
      />
      <button
        type="submit"
        className="flex min-h-target min-w-target items-center justify-center border border-soil bg-card text-soil hover:bg-wood"
      >
        <SearchIcon />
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
      className={`flex min-h-target items-center px-sm text-[1.0625rem] no-underline ${
        current
          ? "font-bold text-soil underline decoration-2 underline-offset-8"
          : "font-semibold text-ink hover:underline hover:decoration-2 hover:underline-offset-8"
      }`}
    >
      {label}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const desktopSearchId = useId();
  const mobileSearchId = useId();

  // Escape closes the mobile menu and puts focus back on the Menu button.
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

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="relative">
      <div className="awning">
        <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-x-md gap-y-sm px-md py-md sm:px-lg xl:px-xl">
          {/* Logo */}
          <Link
            href="/"
            className="mr-auto flex min-h-target items-center gap-sm text-title font-bold text-soil no-underline xl:mr-0 xl:text-[1.5rem]"
          >
            <span aria-hidden="true" className="block size-8 shrink-0 bg-soil xl:size-10" />
            Common Ground
          </Link>

          {/* Desktop: everything in one row */}
          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-xs">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <NavLink {...link} current={isCurrent(pathname, link.href)} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="hidden min-w-64 max-w-xl flex-1 xl:flex">
            <SearchForm id={desktopSearchId} />
          </div>

          <Link
            href="/help"
            aria-current={isCurrent(pathname, "/help") ? "page" : undefined}
            className="hidden min-h-target items-center px-sm font-semibold text-ink no-underline hover:underline xl:flex"
          >
            Help
          </Link>

          <Link
            href="/ask"
            className="hidden min-h-target items-center rounded-none bg-soil px-lg font-bold text-wood no-underline hover:bg-ink sm:flex"
          >
            <span aria-hidden="true">+&nbsp;</span>Ask a question
          </Link>

          <Link
            href="/sign-in"
            className="hidden min-h-target items-center px-sm font-bold text-soil underline underline-offset-4 xl:flex"
          >
            Sign in
          </Link>

          {/* Narrow screens and high zoom: Menu button */}
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex min-h-target min-w-target items-center gap-sm rounded-sm border-[1.5px] border-soil bg-card px-md font-bold text-soil xl:hidden"
          >
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>

        {/* Mobile menu panel */}
        <div
          id={menuId}
          hidden={!menuOpen}
          className="border-t border-hairline bg-card xl:hidden"
        >
          <div className="mx-auto flex max-w-site flex-col gap-md px-md py-lg sm:px-lg">
            <SearchForm id={mobileSearchId} />
            <nav aria-label="Main">
              <ul className="flex flex-col">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <NavLink {...link} current={isCurrent(pathname, link.href)} onClick={closeMenu} />
                  </li>
                ))}
                <li>
                  <NavLink href="/help" label="Help" current={isCurrent(pathname, "/help")} onClick={closeMenu} />
                </li>
              </ul>
            </nav>
            <div className="flex flex-wrap items-center gap-md border-t border-hairline pt-md">
              <Link
                href="/ask"
                onClick={closeMenu}
                className="flex min-h-target items-center bg-soil px-lg font-bold text-wood no-underline hover:bg-ink sm:hidden"
              >
                <span aria-hidden="true">+&nbsp;</span>Ask a question
              </Link>
              <Link
                href="/sign-in"
                onClick={closeMenu}
                className="flex min-h-target items-center px-sm font-bold text-soil underline underline-offset-4"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="awning-scallops" />
    </header>
  );
}
