import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'destructive' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Badge({ 
  children, 
  variant = 'default',
  size = 'md',
  className 
}: BadgeProps) {
  const variantClasses = {
    default: 'badge-default',
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    destructive: 'badge-destructive',
    outline: 'badge-outline'
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-0.5',
    lg: 'text-sm px-3 py-1'
  };

  return (
    <span className={cn(
      'badge',
      variantClasses[variant],
      sizeClasses[size],
      className
    )}>
      {children}
    </span>
  );
}

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ 
  status, 
  variant = 'default',
  size = 'md' 
}: StatusBadgeProps) {
  const statusVariantMap = {
    default: 'default',
    success: 'success',
    warning: 'warning',
    destructive: 'destructive',
    info: 'primary'
  } as const;

  return (
    <Badge 
      variant={statusVariantMap[variant]}
      size={size}
    >
      {status}
    </Badge>
  );
}