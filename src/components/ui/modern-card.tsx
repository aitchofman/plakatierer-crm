import { ReactNode } from 'react';

interface ModernCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

export function ModernCard({ 
  children, 
  className = '', 
  hover = false,
  padding = 'lg'
}: ModernCardProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6', 
    lg: 'p-8',
    xl: 'p-10'
  };

  return (
    <div 
      className={`
        ${hover ? 'card-modern-hover' : 'card-modern'} 
        ${paddingClasses[padding]} 
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface ModernCardHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function ModernCardHeader({ title, subtitle, action }: ModernCardHeaderProps) {
  return (
    <div className="flex justify-between items-start mb-6">
      <div>
        <h3 className="text-heading-lg text-base-content font-semibold">
          {title}
        </h3>
        {subtitle && (
          <p className="text-body-md text-base-content/60 mt-1">
            {subtitle}
          </p>
        )}
      </div>
      {action && (
        <div className="flex-shrink-0 ml-4">
          {action}
        </div>
      )}
    </div>
  );
}

interface ModernCardContentProps {
  children: ReactNode;
  className?: string;
}

export function ModernCardContent({ children, className = '' }: ModernCardContentProps) {
  return (
    <div className={`text-base-content ${className}`}>
      {children}
    </div>
  );
}