import React, { forwardRef, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>((
  {
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    fullWidth = false,
    className = '',
    disabled,
    ...props
  },
  ref
) => {
  // Mapping des variants aux classes ROBERT DESIGN SYSTEM
  const getVariantClass = () => {
    const variantMap = {
      primary: 'r-btn-primary',
      secondary: 'r-btn-secondary',
      ghost: 'r-btn-ghost',
      danger: 'r-btn-danger',
      'danger-outline': 'r-btn-danger-outline',
      outline: 'r-btn-secondary',
    };
    return variantMap[variant] || 'r-btn-primary';
  };

  // Mapping des tailles aux classes ROBERT DESIGN SYSTEM
  const getSizeClass = () => {
    const sizeMap = {
      sm: 'r-btn-sm',
      md: '',
      lg: 'r-btn-lg',
      icon: 'r-btn-icon',
    };
    return sizeMap[size] || '';
  };

  // Construction de la classe finale
  const baseClass = 'r-btn';
  const variantClass = getVariantClass();
  const sizeClass = getSizeClass();
  const fullWidthClass = fullWidth ? 'w-full' : '';
  const customClass = className;

  const finalClass = [
    baseClass,
    variantClass,
    sizeClass,
    fullWidthClass,
    customClass
  ].filter(Boolean).join(' ');

  return (
    <button
      ref={ref}
      className={finalClass}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="material-icons-round animate-spin">progress_activity</span>
      ) : (
        <>
          {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
        </>
      )}
    </button>
  );
});

Button.displayName = 'Button';
