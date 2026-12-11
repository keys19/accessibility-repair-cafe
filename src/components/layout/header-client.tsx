"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { signOut } from "@/app/actions/auth";
import { IconPlus } from "@/components/ui/icons";
import { SearchField } from "@/components/ui/search-field";
import { btn } from "@/components/ui/styles";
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
      <SearchField id={id} label="Search posts and guides" labelHidden placeholder="Search" size="compact" className="w-full" />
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
        <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-x-md gap-y-sm px-md py-sm sm:px-lg xl:flex-nowrap">
          <Link
            href="/"
            className="mr-auto flex min-h-target shrink-0 items-center gap-sm text-title font-semibold text-awning-soil no-underline xl:mr-0 xl:text-[1.25rem]"
          >
            <Image src="/brand/navbar/navbar-icon.svg" alt="" width={36} height={36} unoptimized className="shrink-0" />
            Common Ground
          </Link>

          <nav aria-label="Main" className="hidden shrink-0 xl:block">
            <ul className="flex items-center gap-xs">
              {[...NAV_LINKS, { href: "/help", label: "Help" } as const].map((link) => (
                <li key={link.href}>
                  <NavLink {...link} current={isCurrent(pathname, link.href)} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto hidden min-w-40 max-w-search flex-1 pl-lg xl:flex">
            <SearchForm id={desktopSearchId} />
          </div>

          <Link
            href="/ask"
            className={`${btn.header} shrink-0 max-sm:hidden`}
          >
            <IconPlus size={18} />
            Ask a question
          </Link>

          <div className="hidden shrink-0 xl:block">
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
        <div id={menuId} hidden={!menuOpen} className="cg-arrive border-t border-hairline bg-card text-ink xl:hidden">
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
                className={`${btn.primary} sm:hidden`}
              >
                <IconPlus size={18} />
                Ask a question
              </Link>
              {user ? null : (
                <Link href={signInHref} className={btn.link}>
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
