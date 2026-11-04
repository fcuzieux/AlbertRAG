import { forwardRef, TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  characterCount?: boolean;
  maxLength?: number;
  fullWidth?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>((
  {
    label,
    error,
    hint,
    characterCount = false,
    maxLength,
    fullWidth = true,
    className = '',
    id,
    disabled,
    rows = 4,
    ...props
  },
  ref
) => {
  const textareaId = id || 'textarea-' + Math.random().toString(36).substr(2, 9);
  const value = props.value || '';
  const charCount = characterCount && maxLength ? String(value).length + '/' + maxLength : null;
  const isOverLimit = characterCount && maxLength && String(value).length > maxLength;

  // Construction des classes
  const containerClass = `r-input-group ${fullWidth ? 'w-full' : ''}`;
  const textareaClass = [
    'r-textarea',
    error || isOverLimit ? 'r-input-error' : '',
    disabled ? 'opacity-50 cursor-not-allowed' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={containerClass}>
      {label && <label htmlFor={textareaId} className="r-label">{label}</label>}
      <textarea
        ref={ref}
        id={textareaId}
        disabled={disabled}
        rows={rows}
        maxLength={maxLength}
        className={textareaClass}
        {...props}
      />
      <div className="r-progress-header" style={{ padding: '4px 0', borderBottom: 'none' }}>
        {error && <p className="r-input-error-msg">{error}</p>}
        {characterCount && !error && (
          <p className={`r-input-hint ${isOverLimit ? 'text-rose-600' : ''}`}>
            {charCount}
          </p>
        )}
      </div>
      {hint && !error && !characterCount && <p className="r-input-hint">{hint}</p>}
    </div>
  );
});

Textarea.displayName = 'Textarea';
