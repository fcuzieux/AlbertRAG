import React, { forwardRef, InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>((
  {
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    fullWidth = true,
    className = '',
    type = 'text',
    id,
    disabled,
    ...props
  },
  ref
) => {
  const inputId = id || 'input-' + Math.random().toString(36).substr(2, 9);
  const hasIcon = leftIcon || rightIcon;

  // Construction des classes pour le conteneur
  const containerClass = `r-input-group ${fullWidth ? 'w-full' : ''}`;

  // Construction des classes pour l'input
  const inputClass = [
    'r-input',
    error ? 'r-input-error' : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
    hasIcon ? 'pr-10' : 'pr-3',
    leftIcon ? 'pl-10' : 'pl-3',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClass}>
      {label && (
        <label htmlFor={inputId} className="r-label">
          {label}
        </label>
      )}
      
      {hasIcon ? (
        <div className="r-input-with-icon">
          {leftIcon && (
            <span className="material-icons-round r-input-icon">{leftIcon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            className={inputClass}
            {...props}
          />
          {rightIcon && (
            <span className="r-input-icon" style={{ left: 'auto', right: '12px' }}>
              {rightIcon}
            </span>
          )}
        </div>
      ) : (
        <input
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          className={inputClass}
          {...props}
        />
      )}
      
      {error && (
        <p className="r-input-error-msg">{error}</p>
      )}
      {hint && !error && (
        <p className="r-input-hint">{hint}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
