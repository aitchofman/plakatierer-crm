import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Navigation, MobileNavigation } from '@/components/ui/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut } from 'lucide-react';

const navigation = [
  { 
    name: 'Dashboard', 
    href: '/dashboard',
    icon: 'LayoutDashboard' as const,
    description: 'Übersicht und Statistiken'
  },
  { 
    name: 'Kunden', 
    href: '/dashboard/kunden',
    icon: 'Users' as const,
    description: 'Kundenverwaltung'
  },
  { 
    name: 'Angebote', 
    href: '/dashboard/angebote',
    icon: 'FileText' as const,
    description: 'Angebotserstellung'
  },
  { 
    name: 'Aufträge', 
    href: '/dashboard/auftraege',
    icon: 'ClipboardList' as const,
    description: 'Auftragsverwaltung'
  },
  { 
    name: 'Wochenplanung', 
    href: '/dashboard/wochenplanung',
    icon: 'Calendar' as const,
    description: 'Zeitplanung'
  },
  { 
    name: 'Plakatierer', 
    href: '/dashboard/plakatierer',
    icon: 'Wrench' as const,
    description: 'Mitarbeiterverwaltung'
  },
  { 
    name: 'Abrechnungen', 
    href: '/dashboard/abrechnungen',
    icon: 'Euro' as const,
    description: 'Monatsabrechnungen'
  },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Salient-inspired Navigation Header */}
      <nav className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container">
          <div className="flex h-16 justify-between items-center">
            {/* Logo and Brand */}
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center space-x-3 group">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center text-white font-bold text-lg transition-all duration-200 group-hover:scale-105 shadow-sm">
                  P
                </div>
                <span className="text-heading-xl font-bold bg-gradient-to-r from-blue-700 to-slate-900 bg-clip-text text-transparent">
                  Plakatierer CRM
                </span>
              </Link>
              
              {/* Desktop Navigation */}
              <div className="hidden lg:ml-12 lg:flex">
                <Navigation items={navigation} />
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              {/* User Info */}
              <div className="hidden sm:flex sm:items-center sm:gap-3">
                <div className="text-right">
                  <div className="text-body font-medium text-slate-900">
                    {session.user.name || session.user.email}
                  </div>
                  <div className="text-body-sm text-slate-500">
                    {session.user.rolle}
                  </div>
                </div>
                <Badge variant="primary" size="sm">
                  {session.user.rolle}
                </Badge>
              </div>

              {/* Logout Button */}
              <form action="/api/auth/signout" method="POST">
                <Button
                  type="submit"
                  variant="ghost"
                  size="sm"
                  className="text-slate-500 hover:text-slate-700"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Abmelden</span>
                </Button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="lg:hidden bg-white border-b border-slate-200">
        <div className="container py-3">
          <MobileNavigation items={navigation} />
        </div>
      </div>

      {/* Main Content */}
      <main className="container py-8">
        <div className="animate-in">
          {children}
        </div>
      </main>
    </div>
  );
}
