import { db } from '@/lib/db';
import Link from 'next/link';

async function getAuftraege() {
  return db.auftrag.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      kunde: {
        select: { firmenname: true },
      },
      _count: {
        select: { positionen: true, wochenPlanung: true },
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

export default async function AuftraegePage() {
  const auftraege = await getAuftraege();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Aufträge</h1>
          <p className="text-gray-600">Verwalten Sie Ihre laufenden Aufträge</p>
        </div>
      </div>

      <div className="rounded-lg bg-white shadow">
        {auftraege.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Auftrag
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Kunde
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Zeitraum
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Summe
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Aktionen
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {auftraege.map((auftrag) => (
                  <tr key={auftrag.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{auftrag.projektName}</div>
                        <div className="text-sm text-gray-500">{auftrag.auftragNummer}</div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {auftrag.kunde.firmenname}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {new Date(auftrag.startDatum).toLocaleDateString('de-DE')} - {new Date(auftrag.endeDatum).toLocaleDateString('de-DE')}
                      <div className="text-xs text-gray-400">
                        {auftrag.anzahlWochen} Wochen • {auftrag._count.wochenPlanung} geplant
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {Number(auftrag.gesamtSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusColors[auftrag.status]}`}>
                        {statusLabels[auftrag.status]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                      <Link
                        href={`/dashboard/auftraege/${auftrag.id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Anzeigen
                      </Link>
                      <span className="mx-2 text-gray-300">|</span>
                      <Link
                        href={`/dashboard/auftraege/${auftrag.id}/wochenplanung`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Planung
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-4xl mb-4">📋</p>
            <p className="text-gray-500 mb-4">Noch keine Aufträge vorhanden</p>
            <p className="text-sm text-gray-400">
              Aufträge werden aus angenommenen Angeboten erstellt
            </p>
            <Link
              href="/dashboard/angebote"
              className="mt-4 inline-block text-blue-600 hover:underline"
            >
              Zu den Angeboten →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
