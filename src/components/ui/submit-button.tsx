"use client";

import { useFormStatus } from "react-dom";
import { btn } from "./styles";

/** A submit button that says what it's doing while the form is sending. */
export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  className = "",
  ...rest
}: {
  children: React.ReactNode;
  pendingText: string;
  variant?: keyof typeof btn;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || rest.disabled}
      aria-disabled={pending || undefined}
      className={`${btn[variant]} ${className}`}
      {...rest}
    >
      {pending ? pendingText : children}
    </button>
  );
}
