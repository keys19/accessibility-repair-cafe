import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { getUserId, safeNextPath } from "@/lib/auth";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  if (await getUserId()) redirect(next);

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-form px-md py-xl sm:px-lg">
      <h1 className="text-display">Create an account</h1>
      <p className="mt-sm mb-lg text-soil">
        It&apos;s free. You can ask in your own words. Nobody expects you to know the technical name for the problem.
      </p>
      <AuthForm mode="sign-up" next={next} />
    </main>
  );
}
