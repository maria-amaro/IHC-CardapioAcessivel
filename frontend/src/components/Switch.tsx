interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  /** Texto visual do estado (ex.: "ligado"). Fica oculto para leitores de tela, que já leem o estado do switch. */
  stateText?: string;
  className?: string;
  describedBy?: string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, label, stateText, className = "", describedBy, disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
      className={`switch ${className}`}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
    >
      <span className="switch__track" aria-hidden="true">
        <span className="switch__thumb" />
      </span>
      <span className="switch__label">
        {label}
        {stateText ? <span aria-hidden="true"> {stateText}</span> : null}
      </span>
    </button>
  );
}
