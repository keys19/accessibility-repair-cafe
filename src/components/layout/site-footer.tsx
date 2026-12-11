import Image from "next/image";
import Link from "next/link";

const GROUPS = [
  {
    label: "Find help",
    links: [
      { href: "/discover", label: "Discover" },
      { href: "/guides", label: "Guides" },
      { href: "/groups", label: "Groups" },
      { href: "/ask", label: "Ask a question" },
    ],
  },
  {
    label: "Using the site",
    links: [
      { href: "/help", label: "Help" },
      { href: "/settings/reading", label: "Reading settings" },
      { href: "/insights", label: "Insights" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="mx-auto grid max-w-site gap-xl px-md py-2xl sm:px-lg md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <p className="text-section">
            <Link href="/" className="inline-flex min-h-target items-center gap-sm text-inherit no-underline hover:underline">
              <Image src="/brand/icon/common-ground-icon-on-java.svg" alt="" width={40} height={40} unoptimized className="shrink-0" />
              Common Ground
            </Link>
          </p>
          <p className="mt-sm max-w-[28rem]">
            Fixes for everyday tech from people who&apos;ve already fixed the same thing. Open and free to use.
          </p>
          <p className="mt-sm text-meta">© 2026 Common Ground</p>
        </div>
        {GROUPS.map((g) => (
          <nav key={g.label} aria-label={g.label}>
            <h2 className="site-footer-heading">{g.label}</h2>
            <ul className="mt-xs">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-target items-center">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
