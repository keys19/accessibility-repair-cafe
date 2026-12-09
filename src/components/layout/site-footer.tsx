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
      <div className="mx-auto flex max-w-site flex-col gap-md px-md py-xl sm:px-lg md:flex-row md:items-start md:justify-between">
        <div className="max-w-measure">
          <p className="flex items-center gap-sm font-semibold text-soil">
            <span aria-hidden="true" className="block size-6 bg-soil" />
            Common Ground
          </p>
          <p className="mt-sm text-soil">
            Fixes for everyday tech from people who&apos;ve already fixed the same thing. Open and free to use.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-md">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-target min-w-target items-center justify-center font-semibold">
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
