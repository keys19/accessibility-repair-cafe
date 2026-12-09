"use client";

import { useActionState } from "react";
import Link from "next/link";
import { sendSignInLink, sendSignUpLink, signInWithGoogle } from "@/app/actions/auth";
import { TextField } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormMessage, idle } from "@/components/ui/form-message";

export function AuthForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
  const [state, action] = useActionState(mode === "sign-in" ? sendSignInLink : sendSignUpLink, idle);
  const fields = state.status === "error" ? state.fields ?? {} : {};
  const values = state.status === "error" ? state.values ?? {} : {};
  const sent = state.status === "success";

  return (
    <div className="flex flex-col gap-lg">
      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={next} />
        <SubmitButton variant="secondary" pendingText="Opening Google…" className="w-full justify-center">
          <GoogleLogo />
          Continue with Google
        </SubmitButton>
      </form>

      <div className="flex items-center gap-md" aria-hidden="true">
        <span className="h-px flex-1 bg-hairline" />
        <span className="text-soil">or</span>
        <span className="h-px flex-1 bg-hairline" />
      </div>
      <h2 className="text-title">{mode === "sign-in" ? "Sign in with your email" : "Create an account with your email"}</h2>

      <FormMessage state={state} />

      {sent ? (
        <div className="flex flex-col gap-md">
          <p>
            Can&apos;t find the email? Look in your junk or spam folder. It comes from Supabase Auth on behalf of
            Common Ground.
          </p>
          <p>If it still hasn&apos;t arrived after a few minutes, you can send it again below.</p>
        </div>
      ) : null}

      <form action={action} className="flex flex-col gap-lg" noValidate>
        <input type="hidden" name="next" value={next} />
        {mode === "sign-up" ? (
          <TextField
            id="display_name"
            name="display_name"
            label="Your name on Common Ground"
            hint="Other people will see this. A first name or nickname is fine. You can post anonymously later."
            autoComplete="nickname"
            maxLength={50}
            defaultValue={values.display_name}
            required
            error={fields.display_name}
          />
        ) : null}
        <TextField
          id="email"
          name="email"
          type="email"
          label="Email address"
          hint="We'll email you a link to sign in. No password to remember."
          autoComplete="email"
          inputMode="email"
          defaultValue={values.email}
          required
          error={fields.email}
        />
        <div>
          <SubmitButton pendingText="Sending the email…">
            {sent ? "Send the email again" : mode === "sign-in" ? "Email me a sign-in link" : "Create account"}
          </SubmitButton>
        </div>
      </form>

      <p>
        {mode === "sign-in" ? (
          <>
            New to Common Ground? <Link href={`/sign-up?next=${encodeURIComponent(next)}`}>Create an account</Link>
          </>
        ) : (
          <>
            Already have an account? <Link href={`/sign-in?next=${encodeURIComponent(next)}`}>Sign in</Link>
          </>
        )}
      </p>
    </div>
  );
}

/** Google's "G" mark, shown as their branding guidelines ask. Decorative: the button text says "Google". */
function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
