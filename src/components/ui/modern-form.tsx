'use client';

import { ReactNode, forwardRef, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface FormFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function FormField({ 
  label, 
  error, 
  required = false, 
  description, 
  children, 
  className = '' 
}: FormFieldProps) {
  return (
    <div className={`form-control ${className}`}>
      {label && (
        <label className="label">
          <span className="label-text text-body-md font-medium text-base-content">
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </span>
        </label>
      )}
      {children}
      {description && !error && (
        <div className="label">
          <span className="label-text-alt text-body-sm text-base-content/60">
            {description}
          </span>
        </div>
      )}
      {error && (
        <div className="label">
          <span className="label-text-alt text-body-sm text-error">
            {error}
          </span>
        </div>
      )}
    </div>
  );
}

interface ModernInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'bordered' | 'ghost';
  error?: boolean;
}

export const ModernInput = forwardRef<HTMLInputElement, ModernInputProps>(({
  size = 'md',
  variant = 'bordered',
  error = false,
  className = '',
  ...props
}, ref) => {
  const sizeClasses = {
    sm: 'input-sm',
    md: '',
    lg: 'input-lg'
  };

  const variantClasses = {
    default: 'input',
    bordered: 'input input-bordered',
    ghost: 'input input-ghost'
  };

  return (
    <input
      ref={ref}
      className={`
        input-modern
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${error ? 'input-error' : ''}
        ${className}
      `}
      {...props}
    />
  );
});

ModernInput.displayName = 'ModernInput';

interface ModernSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'bordered' | 'ghost';
  error?: boolean;
  placeholder?: string;
}

export const ModernSelect = forwardRef<HTMLSelectElement, ModernSelectProps>(({
  size = 'md',
  variant = 'bordered',
  error = false,
  placeholder,
  children,
  className = '',
  ...props
}, ref) => {
  const sizeClasses = {
    sm: 'select-sm',
    md: '',
    lg: 'select-lg'
  };

  const variantClasses = {
    default: 'select',
    bordered: 'select select-bordered',
    ghost: 'select select-ghost'
  };

  return (
    <select
      ref={ref}
      className={`
        select-modern
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${error ? 'select-error' : ''}
        ${className}
      `}
      {...props}
    >
      {placeholder && (
        <option disabled value="">
          {placeholder}
        </option>
      )}
      {children}
    </select>
  );
});

ModernSelect.displayName = 'ModernSelect';

interface ModernTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'bordered' | 'ghost';
  error?: boolean;
}

export const ModernTextarea = forwardRef<HTMLTextAreaElement, ModernTextareaProps>(({
  size = 'md',
  variant = 'bordered',
  error = false,
  className = '',
  ...props
}, ref) => {
  const sizeClasses = {
    sm: 'textarea-sm',
    md: '',
    lg: 'textarea-lg'
  };

  const variantClasses = {
    default: 'textarea',
    bordered: 'textarea textarea-bordered',
    ghost: 'textarea textarea-ghost'
  };

  return (
    <textarea
      ref={ref}
      className={`
        textarea transition-modern focus:border-primary focus:ring-2 focus:ring-primary/20
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${error ? 'textarea-error' : ''}
        ${className}
      `}
      {...props}
    />
  );
});

ModernTextarea.displayName = 'ModernTextarea';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  error?: boolean;
}

export const ModernCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(({
  label,
  description,
  error = false,
  className = '',
  ...props
}, ref) => {
  return (
    <div className="form-control">
      <label className="label cursor-pointer justify-start gap-3">
        <input
          ref={ref}
          type="checkbox"
          className={`checkbox checkbox-primary ${error ? 'checkbox-error' : ''} ${className}`}
          {...props}
        />
        <div>
          <span className="label-text text-body-md text-base-content">
            {label}
          </span>
          {description && (
            <div className="label-text-alt text-body-sm text-base-content/60">
              {description}
            </div>
          )}
        </div>
      </label>
    </div>
  );
});

ModernCheckbox.displayName = 'ModernCheckbox';