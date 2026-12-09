/** Error or success message for a form. Errors say what happened and how to fix it. */
export type FormState = { status: "idle" } | { status: "error"; message: string; fields?: Record<string, string>; values?: Record<string, string> } | { status: "success"; message: string; data?: Record<string, string> };

export const idle: FormState = { status: "idle" };

export function FormMessage({ state }: { state: FormState }) {
  if (state.status === "idle") return null;
  if (state.status === "error") {
    return (
      <div role="alert" className="rounded-sm border border-sceptre bg-card px-md py-sm">
        <p className="font-semibold text-ink">
          <span aria-hidden="true">! </span>
          {state.message}
        </p>
      </div>
    );
  }
  return (
    <div role="status" className="rounded-sm bg-cerulean-mist px-md py-sm">
      <p className="font-semibold text-ink">
        <span aria-hidden="true">✓ </span>
        {state.message}
      </p>
    </div>
  );
}
