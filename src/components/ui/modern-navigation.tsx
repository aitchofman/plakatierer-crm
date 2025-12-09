'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavigationItem {
  name: string;
  href: string;
  icon: string;
  description: string;
}

interface ModernNavigationProps {
  navigation: NavigationItem[];
  mobile?: boolean;
}

export function ModernNavigation({ navigation, mobile = false }: ModernNavigationProps) {
  const pathname = usePathname();

  if (mobile) {
    return (
      <>
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-modern whitespace-nowrap
                ${isActive 
                  ? 'bg-primary text-primary-content shadow-md' 
                  : 'text-base-content/70 hover:text-base-content hover:bg-base-200'
                }
              `}
            >
              <span className="text-base">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </>
    );
  }

  return (
    <>
      {navigation.map((item) => {
        const isActive = pathname === item.href;
        return (
          <div key={item.name} className="group relative">
            <Link
              href={item.href}
              className={`
                nav-link relative
                ${isActive ? 'nav-link-active' : 'nav-link-inactive'}
              `}
            >
              <span className="flex items-center gap-2">
                <span className="text-sm">{item.icon}</span>
                {item.name}
              </span>
            </Link>
            
            {/* Tooltip */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-3 py-2 bg-neutral text-neutral-content text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50 whitespace-nowrap shadow-modern-lg">
              {item.description}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-neutral"></div>
            </div>
          </div>
        );
      })}
    </>
  );
}