import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getUserId, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  if (await getUserId()) redirect(next);
  const linkFailed = params.error === "link";
  const googleFailed = params.error === "google";

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-form px-md py-xl sm:px-lg">
      <h1 className="text-display">Sign in</h1>
      <p className="mt-sm mb-lg text-soil">Sign in to ask questions, reply, upvote and save posts.</p>
      {linkFailed ? (
        <div role="alert" className="mb-lg rounded-sm border border-sceptre bg-card px-md py-sm">
          <p className="font-semibold">That sign-in link didn&apos;t work.</p>
          <p>
            Links work once, last one hour, and must be opened in the same browser you asked from. Enter your email
            below to get a new one.
          </p>
        </div>
      ) : null}
      {googleFailed ? (
        <div role="alert" className="mb-lg rounded-sm border border-sceptre bg-card px-md py-sm">
          <p className="font-semibold">Signing in with Google didn&apos;t finish.</p>
          <p>If you closed the Google window or pressed Cancel, that&apos;s fine. Try again, or use your email below.</p>
        </div>
      ) : null}
      <AuthForm mode="sign-in" next={next} />
    </main>
  );
}
