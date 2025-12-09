import { ReactNode } from 'react';

interface ModernTableProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  zebra?: boolean;
  pinRows?: boolean;
  pinCols?: boolean;
}

export function ModernTable({ 
  children, 
  className = '', 
  size = 'md',
  zebra = true,
  pinRows = true,
  pinCols = false 
}: ModernTableProps) {
  const sizeClasses = {
    sm: 'table-sm',
    md: '',
    lg: 'table-lg'
  };

  return (
    <div className="overflow-x-auto shadow-modern rounded-xl border border-base-300/50">
      <table 
        className={`
          table-modern
          ${sizeClasses[size]}
          ${zebra ? 'table-zebra' : ''}
          ${pinRows ? 'table-pin-rows' : ''}
          ${pinCols ? 'table-pin-cols' : ''}
          ${className}
        `}
      >
        {children}
      </table>
    </div>
  );
}

interface ModernTableHeadProps {
  children: ReactNode;
  className?: string;
}

export function ModernTableHead({ children, className = '' }: ModernTableHeadProps) {
  return (
    <thead className={`bg-base-200/70 ${className}`}>
      {children}
    </thead>
  );
}

interface ModernTableBodyProps {
  children: ReactNode;
  className?: string;
}

export function ModernTableBody({ children, className = '' }: ModernTableBodyProps) {
  return (
    <tbody className={className}>
      {children}
    </tbody>
  );
}

interface ModernTableRowProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function ModernTableRow({ children, className = '', hover = true }: ModernTableRowProps) {
  return (
    <tr className={`${hover ? 'hover' : ''} ${className}`}>
      {children}
    </tr>
  );
}

interface ModernTableCellProps {
  children: ReactNode;
  className?: string;
  header?: boolean;
}

export function ModernTableCell({ children, className = '', header = false }: ModernTableCellProps) {
  if (header) {
    return (
      <th className={`text-caption text-base-content/70 font-semibold ${className}`}>
        {children}
      </th>
    );
  }

  return (
    <td className={`text-body-md ${className}`}>
      {children}
    </td>
  );
}

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ 
  status, 
  variant = 'default',
  size = 'md' 
}: StatusBadgeProps) {
  const variantClasses = {
    default: 'badge-neutral',
    success: 'badge-success',
    warning: 'badge-warning', 
    error: 'badge-error',
    info: 'badge-info'
  };

  const sizeClasses = {
    sm: 'badge-sm',
    md: '',
    lg: 'badge-lg'
  };

  return (
    <div className={`
      badge font-medium
      ${variantClasses[variant]}
      ${sizeClasses[size]}
    `}>
      {status}
    </div>
  );
}