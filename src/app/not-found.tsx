import Link from "next/link";
import Form from "next/form";
import { btn, input, pageMain } from "@/components/ui/styles";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className={pageMain}>
      <div className="max-w-measure">
        <p className="font-semibold text-soil">Page not found</p>
        <h1 className="mt-xs text-display">We can&apos;t find that page</h1>
        <p className="mt-sm">
          The link might be old, or the page might have been moved or deleted. If you typed the address, check it for
          typos.
        </p>

        <Form action="/discover" className="mt-lg" role="search" aria-label="Search for a fix">
          <label htmlFor="nf-q" className="font-semibold">
            Search for a fix instead
          </label>
          <div className="mt-sm flex flex-wrap gap-sm">
            <input id="nf-q" name="q" type="search" placeholder="Describe the problem in your own words" className={`${input} min-w-0 flex-1 basis-64`} />
            <button type="submit" className={btn.primary}>
              Search
            </button>
          </div>
        </Form>

        <h2 className="mt-xl text-title">Or go to</h2>
        <ul className="mt-sm flex flex-col">
          <li>
            <Link href="/" className="flex min-h-target items-center">Home</Link>
          </li>
          <li>
            <Link href="/discover" className="flex min-h-target items-center">Discover fixes</Link>
          </li>
          <li>
            <Link href="/help" className="flex min-h-target items-center">Help</Link>
          </li>
        </ul>
      </div>
    </main>
  );
}
