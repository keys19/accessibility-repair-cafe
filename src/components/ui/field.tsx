import { input as inputClass, label as labelClass, hint as hintClass } from "./styles";

type Common = {
  id: string;
  label: string;
  hint?: React.ReactNode;
  error?: string;
  optional?: boolean;
};

function describedBy(id: string, hint?: React.ReactNode, error?: string) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

function Label({ id, label, optional }: Pick<Common, "id" | "label" | "optional">) {
  return (
    <label htmlFor={id} className={labelClass}>
      {label}
      {optional ? <span className="font-normal text-soil"> (optional)</span> : null}
    </label>
  );
}

function HintAndError({ id, hint, error }: Pick<Common, "id" | "hint" | "error">) {
  return (
    <>
      {hint ? (
        <span id={`${id}-hint`} className={hintClass}>
          {hint}
        </span>
      ) : null}
      {error ? (
        <span id={`${id}-error`} className="mt-xs flex gap-xs font-semibold text-sceptre">
          <span aria-hidden="true">!</span>
          {error}
        </span>
      ) : null}
    </>
  );
}

export function TextField({
  id,
  label,
  hint,
  error,
  optional,
  className,
  ...rest
}: Common & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      <HintAndError id={id} hint={hint} error={error} />
      <input
        id={id}
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        className={`${inputClass} mt-sm`}
        {...rest}
      />
    </div>
  );
}

export function TextArea({
  id,
  label,
  hint,
  error,
  optional,
  className,
  ...rest
}: Common & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      <HintAndError id={id} hint={hint} error={error} />
      <textarea
        id={id}
        aria-describedby={describedBy(id, hint, error)}
        aria-invalid={error ? true : undefined}
        className={`${inputClass} mt-sm min-h-40 leading-[var(--cg-leading)]`}
        {...rest}
      />
    </div>
  );
}
