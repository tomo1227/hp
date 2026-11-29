"use client";

import type { ReactNode, TextareaHTMLAttributes } from "react";
import { useId } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: ReactNode;
  error?: string;
};

export function Textarea({
  label,
  error,
  id,
  required,
  rows = 6,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const errorId = `${fieldId}-error`;

  return (
    <div className="ds-field">
      <label
        className="ds-field__label"
        htmlFor={fieldId}
        data-required={required || undefined}
      >
        {label}
      </label>
      <textarea
        id={fieldId}
        required={required}
        rows={rows}
        className="ds-field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      />
      {error ? (
        <p className="ds-field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
