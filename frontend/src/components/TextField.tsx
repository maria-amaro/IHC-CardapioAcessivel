import type { HTMLAttributes } from "react";
import { Icon } from "./Icon";

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  /** Mostra "(obrigatório)" no rótulo, em texto (não só por cor ou asterisco). */
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
  list?: string;
  type?: "text" | "password";
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
}

/** Campo de formulário acessível: rótulo visível, dica e erro ligados por aria-describedby. */
export function TextField({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  required,
  multiline,
  rows = 3,
  maxLength,
  placeholder,
  list,
  type = "text",
  inputMode,
  autoComplete = "off",
}: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    value,
    maxLength,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    "aria-required": required ? true : undefined,
    className: `input input--plain${error ? " input--error" : ""}`,
  } as const;

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
        {required ? <span className="field-required"> (obrigatório)</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="hint">
          {hint}
        </p>
      ) : null}
      {multiline ? (
        <textarea {...common} rows={rows} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...common} type={type} list={list} inputMode={inputMode} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
      )}
      {error ? (
        <p id={errorId} className="field-error">
          <Icon name="alert" size={16} />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
