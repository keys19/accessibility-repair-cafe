import type { Metadata } from "next";
import { getReadingPrefs } from "@/lib/reading-prefs-server";
import { getUserId } from "@/lib/auth";
import { ReadingForm } from "@/components/settings/reading-form";

export const metadata: Metadata = { title: "Reading settings" };

export default async function ReadingSettingsPage() {
  const [prefs, userId] = await Promise.all([getReadingPrefs(), getUserId()]);
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site px-md py-xl sm:px-lg">
      <h1 className="text-display">Reading settings</h1>
      <p className="mt-sm mb-lg max-w-measure">
        Change how Common Ground looks so it&apos;s comfortable for you. These settings apply to every page.
        {userId ? null : " You don't need an account: they're saved in this browser."}
      </p>
      <ReadingForm initial={prefs} signedIn={Boolean(userId)} />
    </main>
  );
}
