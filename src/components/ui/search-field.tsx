"use client";

import { useRef, useState } from "react";
import { IconClose, IconSearch } from "./icons";

export function SearchField({
  id,
  label,
  labelHidden = false,
  name = "q",
  defaultValue = "",
  placeholder,
  size = "large",
  className = "",
}: {
  id: string;
  label: string;
  labelHidden?: boolean;
  name?: string;
  defaultValue?: string;
  placeholder?: string;
  size?: "compact" | "large";
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [filled, setFilled] = useState(Boolean(defaultValue));
  const compact = size === "compact";

  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className={labelHidden ? "sr-only" : "font-semibold"}>
        {label}
      </label>
      <div className={`search-field ${labelHidden ? "" : "mt-sm"}`} data-size={size}>
        <input
          ref={ref}
          id={id}
          name={name}
          type="search"
          autoComplete="off"
          defaultValue={defaultValue}
          placeholder={placeholder}
          onInput={(e) => setFilled(e.currentTarget.value !== "")}
        />
        {filled ? (
          <button
            type="button"
            aria-label="Clear search"
            className="search-field-clear"
            onClick={() => {
              if (ref.current) {
                ref.current.value = "";
                ref.current.focus();
              }
              setFilled(false);
            }}
          >
            <IconClose size={compact ? 18 : 20} strokeWidth={2.5} />
          </button>
        ) : null}
        <button type="submit" className="search-field-submit" aria-label={compact ? "Search" : undefined}>
          <IconSearch size={compact ? 20 : 18} />
          {compact ? null : "Search"}
        </button>
      </div>
    </div>
  );
}
