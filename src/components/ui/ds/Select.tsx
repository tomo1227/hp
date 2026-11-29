"use client";

import type { ReactNode, SelectHTMLAttributes } from "react";
import { useId } from "react";

type SelectOption = {
  label: string;
  value: string;
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: ReactNode;
  options: SelectOption[];
  /** 選択肢グループごと並べたい場合に使う（options と併用可） */
  children?: ReactNode;
  error?: string;
};

export function Select({
  label,
  options,
  children,
  error,
  id,
  required,
  ...rest
}: SelectProps) {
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
      <select
        id={fieldId}
        required={required}
        className="ds-field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...rest}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {children}
      </select>
      {error ? (
        <p className="ds-field__error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
