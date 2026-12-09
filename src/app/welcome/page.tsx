import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireProfile, safeNextPath } from "@/lib/auth";
import { ChooseNameForm } from "@/components/auth/choose-name-form";

export const metadata: Metadata = { title: "Choose your name" };

export default async function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  const profile = await requireProfile(`/welcome?next=${encodeURIComponent(next)}`);

  // Suggest just the first name from Google, never the full name, so people choose what to share.
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const meta = (data?.claims?.user_metadata ?? {}) as Record<string, unknown>;
  const first = typeof meta.given_name === "string" ? meta.given_name : typeof meta.full_name === "string" ? meta.full_name.split(" ")[0] : "";
  const suggested = profile.display_name !== "New member" ? profile.display_name : first.slice(0, 50);

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-form px-md py-xl sm:px-lg">
      <h1 className="text-display">Welcome to Common Ground</h1>
      <p className="mt-sm mb-lg">
        One last thing: choose the name people will see on your questions and replies. It doesn&apos;t have to be your
        real name.
      </p>
      <ChooseNameForm suggested={suggested} next={next} />
    </main>
  );
}
