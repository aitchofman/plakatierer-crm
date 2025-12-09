import { db } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AuftragStatusActions } from './status-actions';

async function getAuftrag(id: string) {
  return db.auftrag.findUnique({
    where: { id },
    include: {
      kunde: true,
      angebot: {
        select: { id: true, angebotNummer: true },
      },
      positionen: {
        include: {
          region: true,
          plakatFormat: true,
        },
      },
      wochenPlanung: {
        orderBy: { kalenderwoche: 'asc' },
        include: {
          _count: {
            select: { zuweisungen: true },
          },
        },
      },
    },
  });
}

const statusLabels: Record<string, string> = {
  OFFEN: 'Offen',
  IN_BEARBEITUNG: 'In Bearbeitung',
  ABGESCHLOSSEN: 'Abgeschlossen',
  STORNIERT: 'Storniert',
};

const statusColors: Record<string, string> = {
  OFFEN: 'bg-blue-100 text-blue-800',
  IN_BEARBEITUNG: 'bg-yellow-100 text-yellow-800',
  ABGESCHLOSSEN: 'bg-green-100 text-green-800',
  STORNIERT: 'bg-red-100 text-red-800',
};

const wochenStatusLabels: Record<string, string> = {
  GEPLANT: 'Geplant',
  IN_ARBEIT: 'In Arbeit',
  ABGESCHLOSSEN: 'Abgeschlossen',
  ABGERECHNET: 'Abgerechnet',
};

export default async function AuftragDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auftrag = await getAuftrag(id);

  if (!auftrag) {
    notFound();
  }

  const totalPlakateSoll = auftrag.positionen.reduce((sum, pos) => sum + pos.anzahlPlakateSoll, 0);
  const totalPlakateIst = auftrag.positionen.reduce((sum, pos) => sum + pos.anzahlPlakateIst, 0);
  const fortschritt = totalPlakateSoll > 0 ? Math.round((totalPlakateIst / totalPlakateSoll) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard/auftraege" className="text-sm text-gray-600 hover:text-gray-900">
            ← Zurück zur Übersicht
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">{auftrag.projektName}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-gray-600">{auftrag.auftragNummer}</span>
            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusColors[auftrag.status]}`}>
              {statusLabels[auftrag.status]}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/dashboard/auftraege/${auftrag.id}/wochenplanung`}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Wochenplanung
          </Link>
          <AuftragStatusActions auftragId={auftrag.id} status={auftrag.status} />
        </div>
      </div>

      {/* Fortschrittsanzeige */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold mb-4">Fortschritt</h2>
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${fortschritt}%` }}
              />
            </div>
          </div>
          <span className="text-lg font-bold text-gray-900">{fortschritt}%</span>
        </div>
        <div className="mt-2 flex justify-between text-sm text-gray-500">
          <span>{totalPlakateIst.toLocaleString('de-DE')} / {totalPlakateSoll.toLocaleString('de-DE')} Plakate</span>
          <span>{auftrag.wochenPlanung.length} / {auftrag.anzahlWochen} Wochen geplant</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Hauptinhalt */}
        <div className="lg:col-span-2 space-y-6">
          {/* Kunde */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Kunde</h2>
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">{auftrag.kunde.firmenname}</p>
                <p className="text-sm text-gray-500">{auftrag.kunde.kundennummer}</p>
                {auftrag.kunde.ansprechpartner && (
                  <p className="text-sm text-gray-500 mt-2">{auftrag.kunde.ansprechpartner}</p>
                )}
              </div>
              <Link
                href={`/dashboard/kunden/${auftrag.kunde.id}`}
                className="text-sm text-blue-600 hover:underline"
              >
                Zum Kunden →
              </Link>
            </div>
          </div>

          {/* Positionen */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Positionen</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Region</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Format</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Soll</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Ist</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Fortschritt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {auftrag.positionen.map((pos) => {
                    const posFortschritt = pos.anzahlPlakateSoll > 0 
                      ? Math.round((pos.anzahlPlakateIst / pos.anzahlPlakateSoll) * 100) 
                      : 0;
                    return (
                      <tr key={pos.id}>
                        <td className="px-4 py-3 text-sm">{pos.region.name}</td>
                        <td className="px-4 py-3 text-sm">{pos.plakatFormat.name}</td>
                        <td className="px-4 py-3 text-sm text-right">{pos.anzahlPlakateSoll.toLocaleString('de-DE')}</td>
                        <td className="px-4 py-3 text-sm text-right">{pos.anzahlPlakateIst.toLocaleString('de-DE')}</td>
                        <td className="px-4 py-3 text-sm text-right">
                          <span className={posFortschritt >= 100 ? 'text-green-600' : 'text-gray-600'}>
                            {posFortschritt}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Wochenplanung */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Wochenplanung</h2>
              <Link
                href={`/dashboard/auftraege/${auftrag.id}/wochenplanung`}
                className="text-sm text-blue-600 hover:underline"
              >
                Bearbeiten →
              </Link>
            </div>
            {auftrag.wochenPlanung.length > 0 ? (
              <div className="space-y-2">
                {auftrag.wochenPlanung.map((woche) => (
                  <div
                    key={woche.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
                  >
                    <div>
                      <span className="font-medium">KW {woche.kalenderwoche}/{woche.jahr}</span>
                      <span className="text-sm text-gray-500 ml-2">
                        ({new Date(woche.wochenStart).toLocaleDateString('de-DE')} - {new Date(woche.wochenEnde).toLocaleDateString('de-DE')})
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500">
                        {woche._count.zuweisungen} Zuweisungen
                      </span>
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                        woche.status === 'ABGESCHLOSSEN' ? 'bg-green-100 text-green-800' :
                        woche.status === 'IN_ARBEIT' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {wochenStatusLabels[woche.status]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                Noch keine Wochen geplant
              </p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Zeitraum */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Zeitraum</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Startdatum</p>
                <p className="font-medium">{new Date(auftrag.startDatum).toLocaleDateString('de-DE')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Enddatum</p>
                <p className="font-medium">{new Date(auftrag.endeDatum).toLocaleDateString('de-DE')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Laufzeit</p>
                <p className="font-medium">{auftrag.anzahlWochen} Wochen</p>
              </div>
            </div>
          </div>

          {/* Preisübersicht */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Auftragswert</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Netto:</span>
                <span>{Number(auftrag.nettoSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">MwSt.:</span>
                <span>{Number(auftrag.mwstBetrag).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>Gesamt:</span>
                <span>{Number(auftrag.gesamtSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
            </div>
          </div>

          {/* Verknüpftes Angebot */}
          {auftrag.angebot && (
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold mb-4">Angebot</h2>
              <Link
                href={`/dashboard/angebote/${auftrag.angebot.id}`}
                className="text-blue-600 hover:underline"
              >
                {auftrag.angebot.angebotNummer} →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
