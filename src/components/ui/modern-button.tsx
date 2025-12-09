import { ReactNode, forwardRef } from 'react';
import Link from 'next/link';

interface BaseButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' | 'error' | 'success' | 'warning';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  loading?: boolean;
}

interface ButtonProps extends BaseButtonProps {
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
}

interface LinkButtonProps extends BaseButtonProps {
  href: string;
  external?: boolean;
}

const getButtonClasses = (variant: string, size: string, disabled: boolean, loading: boolean) => {
  const baseClasses = 'btn transition-modern';
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary', 
    accent: 'btn-accent',
    ghost: 'btn-ghost',
    outline: 'btn-outline',
    error: 'btn-error',
    success: 'btn-success',
    warning: 'btn-warning'
  };
  const sizeClasses = {
    xs: 'btn-xs',
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg'
  };

  return `
    ${baseClasses}
    ${variantClasses[variant as keyof typeof variantClasses]}
    ${sizeClasses[size as keyof typeof sizeClasses]}
    ${disabled ? 'btn-disabled' : ''}
    ${loading ? 'loading' : ''}
  `.trim().replace(/\s+/g, ' ');
};

export const ModernButton = forwardRef<HTMLButtonElement, ButtonProps>(({
  children,
  variant = 'primary',
  size = 'md', 
  className = '',
  disabled = false,
  loading = false,
  type = 'button',
  onClick,
  ...props
}, ref) => {
  return (
    <button
      ref={ref}
      type={type}
      className={`${getButtonClasses(variant, size, disabled, loading)} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && <span className="loading loading-spinner loading-xs mr-2"></span>}
      {children}
    </button>
  );
});

ModernButton.displayName = 'ModernButton';

export function ModernLinkButton({
  children,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  external = false,
  ...props
}: LinkButtonProps) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${getButtonClasses(variant, size, disabled, loading)} ${className}`}
        {...props}
      >
        {loading && <span className="loading loading-spinner loading-xs mr-2"></span>}
        {children}
        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={`${getButtonClasses(variant, size, disabled, loading)} ${className}`}
      {...props}
    >
      {loading && <span className="loading loading-spinner loading-xs mr-2"></span>}
      {children}
    </Link>
  );
}