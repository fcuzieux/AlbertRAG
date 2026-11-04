import { forwardRef, InputHTMLAttributes } from 'react';

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>((
  { label, checked = false, onChange, className = '', id, disabled, ...props },
  ref
) => {
  const switchId = id || 'switch-' + Math.random().toString(36).substr(2, 9);
  
  return (
    <div className="r-toggle">
      <input
        ref={ref}
        id={switchId}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange && onChange(e.target.checked)}
        disabled={disabled}
        className="sr-only"
        {...props}
      />
      <label htmlFor={switchId} className="r-toggle-track"></label>
      {label && (
        <label htmlFor={switchId} className="r-toggle-label" style={{ opacity: disabled ? 0.5 : 1 }}>
          {label}
        </label>
      )}
    </div>
  );
});

Switch.displayName = 'Switch';
