import Link from "next/link";

/** Page links: 1 2 3 Next page. The current page is marked with aria-current and a filled block. */
export function Pagination({ page, pageCount, href }: { page: number; pageCount: number; href: (page: number) => string }) {
  if (pageCount <= 1) return null;
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1,
  );
  return (
    <nav aria-label="Pages" className="mt-lg">
      <ul className="flex flex-wrap items-center justify-center gap-sm">
        {page > 1 ? (
          <li>
            <Link href={href(page - 1)} className="flex min-h-target items-center px-sm font-semibold">
              Previous page
            </Link>
          </li>
        ) : null}
        {pages.map((p, i) => (
          <li key={p} className="flex items-center gap-sm">
            {i > 0 && p - pages[i - 1] > 1 ? <span aria-hidden="true">…</span> : null}
            {p === page ? (
              <span
                aria-current="page"
                className="flex min-h-target min-w-target items-center justify-center rounded-sm border border-control bg-cerulean font-semibold text-on-cerulean"
              >
                <span className="sr-only">Page </span>
                {p}
              </span>
            ) : (
              <Link href={href(p)} className="flex min-h-target min-w-target items-center justify-center font-semibold">
                <span className="sr-only">Page </span>
                {p}
              </Link>
            )}
          </li>
        ))}
        {page < pageCount ? (
          <li>
            <Link href={href(page + 1)} className="flex min-h-target items-center px-sm font-semibold">
              Next page
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
