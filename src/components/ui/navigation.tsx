'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard,
  Users, 
  FileText,
  ClipboardList,
  Calendar,
  Wrench,
  Euro,
} from 'lucide-react';

const iconMap = {
  LayoutDashboard,
  Users,
  FileText,
  ClipboardList,
  Calendar,
  Wrench,
  Euro,
} as const;

interface NavigationItem {
  name: string;
  href: string;
  icon?: keyof typeof iconMap;
  description?: string;
}

interface NavigationProps {
  items: NavigationItem[];
  className?: string;
}

export function Navigation({ items, className }: NavigationProps) {
  const pathname = usePathname();

  return (
    <nav className={cn('flex items-center space-x-1', className)}>
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
        const Icon = item.icon ? iconMap[item.icon] : null;
        
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              'nav-link',
              isActive ? 'nav-link-active' : ''
            )}
          >
            {Icon && <Icon className="w-4 h-4 mr-2" />}
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}

interface MobileNavigationProps {
  items: NavigationItem[];
  className?: string;
}

export function MobileNavigation({ items, className }: MobileNavigationProps) {
  const pathname = usePathname();

  return (
    <div className={cn('flex gap-2 overflow-x-auto pb-2', className)}>
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
        const Icon = item.icon ? iconMap[item.icon] : null;
        
        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              'nav-link whitespace-nowrap',
              isActive ? 'nav-link-active' : ''
            )}
          >
            {Icon && <Icon className="w-4 h-4 mr-2" />}
            {item.name}
          </Link>
        );
      })}
    </div>
  );
}