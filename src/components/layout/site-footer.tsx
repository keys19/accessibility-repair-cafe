import Link from "next/link";

const LINKS = [
  { href: "/help", label: "Help" },
  { href: "/settings/reading", label: "Reading settings" },
  { href: "/guides", label: "Guides" },
  { href: "/insights", label: "Insights" },
];

export function SiteFooter() {
  return (
    <footer className="mt-2xl border-t border-hairline bg-wood-soft">
      <div className="mx-auto flex max-w-site flex-col gap-xs px-md py-sm sm:px-lg md:flex-row md:items-center md:justify-between md:gap-md">
        <p className="flex flex-wrap items-center gap-x-sm gap-y-xs text-meta text-soil">
          <span aria-hidden="true" className="block size-4 rounded-sm bg-soil" />
          <span className="mr-sm font-semibold">Common Ground</span>
          <span>Fixes for everyday tech from people who&apos;ve already fixed the same thing. Open and free to use.</span>
        </p>
        <nav aria-label="Footer">
          <ul className="-mx-sm flex flex-wrap gap-x-xs">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-target min-w-target items-center justify-center px-sm text-meta font-semibold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
