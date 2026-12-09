import { getCurrentProfile } from "@/lib/auth";
import { HeaderClient } from "./header-client";

export async function SiteHeader() {
  const profile = await getCurrentProfile();
  return (
    <HeaderClient user={profile ? { displayName: profile.display_name, isAdmin: profile.is_admin } : null} />
  );
}
