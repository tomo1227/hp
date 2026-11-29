"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** プレースホルダを label の代わりにしない */
  label: ReactNode;
  /** あると罫が弁柄になり、メッセージがフィールド直下に表示される */
  error?: string;
};

export function Input({ label, error, id, required, ...rest }: InputProps) {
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
      <input
        id={fieldId}
        required={required}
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
