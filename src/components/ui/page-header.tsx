import type { ReactNode } from "react";

export function PageHeader({
  label,
  title,
  lead,
  summary,
  wide = false,
  children,
}: {
  label?: string;
  title: string;
  lead?: string;
  summary?: string[];
  wide?: boolean;
  children?: ReactNode;
}) {
  return (
    <header className="page-band shopfront">
        <div className="mx-auto flex w-full max-w-site flex-col items-center px-md pt-xl pb-lg text-center sm:px-lg">
          {label ? <p className="section-label">{label}</p> : null}
          <h1 className="section-title">{title}</h1>
          {lead ? <p className="mt-sm text-section text-balance">{lead}</p> : null}
          {summary?.length ? (
            <p className={`mt-sm max-w-[62ch] ${wide ? "lg:max-w-none" : ""}`}>
              {summary.map((sentence, i) => (
                <span key={i} className="block text-balance">
                  {sentence}
                </span>
              ))}
            </p>
          ) : null}
          {children ? <div className="mt-md">{children}</div> : null}
        </div>
    </header>
  );
}
