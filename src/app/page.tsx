import { getCurrentProfile } from "@/lib/auth";
import { SignedInHome } from "@/components/home/signed-in-home";
import { Welcome } from "@/components/home/welcome";

export default async function Home({ searchParams }: PageProps<"/">) {
  const profile = await getCurrentProfile();
  if (!profile) return <Welcome />;
  const sp = await searchParams;
  const tab = sp.tab === "upvoted" || sp.tab === "unanswered" ? sp.tab : "latest";
  const limit = Math.min(Math.max(Number(sp.limit) || 10, 10), 100);
  return <SignedInHome profile={profile} tab={tab} limit={limit} />;
}
