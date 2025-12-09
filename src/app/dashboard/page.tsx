import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import Link from 'next/link';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button, LinkButton } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { 
  Users, 
  FileText, 
  ClipboardList, 
  Wrench,
  ArrowRight,
  Calendar,
  Plus
} from 'lucide-react';

const iconMap = {
  Users,
  FileText,
  ClipboardList,
  Wrench,
  ArrowRight,
  Calendar,
  Plus
} as const;

async function getDashboardStats() {
  const [kundenCount, angeboteCount, auftraegeCount, plakatiererCount] = await Promise.all([
    db.kunde.count({ where: { aktiv: true } }),
    db.angebot.count({ where: { status: { in: ['ENTWURF', 'GESENDET'] } } }),
    db.auftrag.count({ where: { status: { in: ['OFFEN', 'IN_BEARBEITUNG'] } } }),
    db.plakatierer.count({ where: { aktiv: true } }),
  ]);

  return { kundenCount, angeboteCount, auftraegeCount, plakatiererCount };
}

async function getRecentKunden() {
  return db.kunde.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: { id: true, firmenname: true, stadt: true, createdAt: true },
  });
}

async function getRecentAuftraege() {
  return db.auftrag.findMany({
    take: 5,
    where: { status: { in: ['OFFEN', 'IN_BEARBEITUNG'] } },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      auftragNummer: true,
      projektName: true,
      status: true,
      kunde: { select: { firmenname: true } },
    },
  });
}

export default async function DashboardPage() {
  const session = await auth();
  const stats = await getDashboardStats();
  const recentKunden = await getRecentKunden();
  const recentAuftraege = await getRecentAuftraege();

  const statusLabels: Record<string, string> = {
    OFFEN: 'Offen',
    IN_BEARBEITUNG: 'In Bearbeitung',
    ABGESCHLOSSEN: 'Abgeschlossen',
    STORNIERT: 'Storniert',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-display-lg text-slate-900">Dashboard</h1>
        <p className="text-body-lg text-slate-600">
          Willkommen zurück, {session?.user.name || session?.user.email}!
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          title="Kunden"
          value={stats.kundenCount.toString()}
          description="Aktive Kunden"
          href="/dashboard/kunden"
          icon="Users"
        />
        <DashboardCard
          title="Angebote"
          value={stats.angeboteCount.toString()}
          description="Offene Angebote"
          href="/dashboard/angebote"
          icon="FileText"
        />
        <DashboardCard
          title="Aufträge"
          value={stats.auftraegeCount.toString()}
          description="Laufende Aufträge"
          href="/dashboard/auftraege"
          icon="ClipboardList"
        />
        <DashboardCard
          title="Plakatierer"
          value={stats.plakatiererCount.toString()}
          description="Aktive Plakatierer"
          href="/dashboard/plakatierer"
          icon="Wrench"
        />
      </div>

      {/* Quick Access & Current Week */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Schnellzugriff" subtitle="Häufige Aktionen" />
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <QuickLink href="/dashboard/angebote/neu" label="Neues Angebot" icon="FileText" />
              <QuickLink href="/dashboard/kunden/neu" label="Neuer Kunde" icon="Users" />
              <QuickLink href="/dashboard/auftraege" label="Aufträge verwalten" icon="ClipboardList" />
              <QuickLink href="/dashboard/abrechnungen" label="Monatsabrechnung" icon="Wrench" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader title="Aktuelle Woche" />
          <CardContent>
            <div className="text-center py-8 text-slate-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-slate-300" />
              <p className="text-body mb-4">Keine Wochenplanung vorhanden</p>
              <LinkButton
                href="/dashboard/wochenplanung"
                variant="outline"
              >
                Zur Wochenplanung
                <ArrowRight className="w-4 h-4 ml-2" />
              </LinkButton>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Customers */}
        <Card>
          <CardHeader
            title="Neueste Kunden"
            action={
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/kunden">
                  Alle anzeigen
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            }
          />
          <CardContent>
            {recentKunden.length > 0 ? (
              <div className="space-y-3">
                {recentKunden.map((kunde) => (
                  <Link
                    key={kunde.id}
                    href={`/dashboard/kunden/${kunde.id}`}
                    className="block p-4 rounded-xl border border-slate-200 hover:bg-slate-50 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-heading-md text-slate-900">{kunde.firmenname}</p>
                        <p className="text-body-sm text-slate-500">{kunde.stadt || 'Keine Stadt'}</p>
                      </div>
                      <span className="text-body-sm text-slate-400">
                        {new Date(kunde.createdAt).toLocaleDateString('de-DE')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-body">Keine Kunden vorhanden</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader
            title="Aktuelle Aufträge"
            action={
              <Button variant="ghost" size="sm" asChild>
                <Link href="/dashboard/auftraege">
                  Alle anzeigen
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            }
          />
          <CardContent>
            {recentAuftraege.length > 0 ? (
              <div className="space-y-3">
                {recentAuftraege.map((auftrag) => (
                  <Link
                    key={auftrag.id}
                    href={`/dashboard/auftraege/${auftrag.id}`}
                    className="block p-4 rounded-xl border border-slate-200 hover:bg-slate-50 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-heading-md text-slate-900">{auftrag.projektName}</p>
                        <p className="text-body-sm text-slate-500">{auftrag.kunde.firmenname}</p>
                      </div>
                      <StatusBadge
                        status={statusLabels[auftrag.status]}
                        variant={
                          auftrag.status === 'OFFEN' ? 'info' :
                          auftrag.status === 'IN_BEARBEITUNG' ? 'warning' :
                          'default'
                        }
                      />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500">
                <ClipboardList className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-body">Keine Aufträge vorhanden</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  value,
  description,
  href,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  href: string;
  icon: keyof typeof iconMap;
}) {
  const Icon = iconMap[icon];
  
  return (
    <Link href={href} className="group">
      <Card hover className="h-full">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 transition-all duration-200 group-hover:bg-blue-200 group-hover:scale-105">
                  <Icon className="w-6 h-6" />
                </div>
                <StatusBadge status={title} variant="primary" size="sm" />
              </div>
              <div className="space-y-1">
                <p className="text-display-sm text-slate-900 font-bold">{value}</p>
                <p className="text-body-sm text-slate-600">{description}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function QuickLink({ 
  href, 
  label, 
  icon
}: { 
  href: string; 
  label: string; 
  icon: keyof typeof iconMap; 
}) {
  const Icon = iconMap[icon];
  
  return (
    <LinkButton
      href={href}
      variant="outline"
      className="justify-start gap-3 h-auto p-4 text-body font-medium"
      pill={false}
    >
      <Icon className="w-5 h-5" />
      {label}
    </LinkButton>
  );
}
