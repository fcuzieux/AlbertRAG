import { forwardRef, SelectHTMLAttributes } from 'react';

interface Option {
  value: string | number;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: Option[];
  fullWidth?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>((
  { label, error, hint, options, fullWidth = true, className = '', id, disabled, ...props },
  ref
) => {
  const selectId = id || 'select-' + Math.random().toString(36).substr(2, 9);

  // Construction des classes
  const containerClass = `r-input-group ${fullWidth ? 'w-full' : ''}`;
  const selectClass = [
    'r-select',
    error ? 'r-input-error' : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClass}>
      {label && <label htmlFor={selectId} className="r-label">{label}</label>}
      <select
        ref={ref}
        id={selectId}
        disabled={disabled}
        className={selectClass}
        {...props}
      >
        {props.children || options.map(option => (
          <option key={String(option.value)} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="r-input-error-msg">{error}</p>}
      {hint && !error && <p className="r-input-hint">{hint}</p>}
    </div>
  );
});

Select.displayName = 'Select';
