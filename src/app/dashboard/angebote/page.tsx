import { db } from '@/lib/db';
import Link from 'next/link';

async function getAngebote() {
  return db.angebot.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      kunde: {
        select: { firmenname: true },
      },
      _count: {
        select: { positionen: true },
      },
    },
  });
}

const statusLabels: Record<string, string> = {
  ENTWURF: 'Entwurf',
  GESENDET: 'Gesendet',
  ANGENOMMEN: 'Angenommen',
  ABGELEHNT: 'Abgelehnt',
  ABGELAUFEN: 'Abgelaufen',
};

const statusColors: Record<string, string> = {
  ENTWURF: 'bg-gray-100 text-gray-800',
  GESENDET: 'bg-blue-100 text-blue-800',
  ANGENOMMEN: 'bg-green-100 text-green-800',
  ABGELEHNT: 'bg-red-100 text-red-800',
  ABGELAUFEN: 'bg-yellow-100 text-yellow-800',
};

export default async function AngebotePage() {
  const angebote = await getAngebote();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Angebote</h1>
          <p className="text-gray-600">Verwalten Sie Ihre Angebote</p>
        </div>
        <Link
          href="/dashboard/angebote/neu"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Neues Angebot
        </Link>
      </div>

      <div className="rounded-lg bg-white shadow">
        {angebote.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Angebot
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
                {angebote.map((angebot) => (
                  <tr key={angebot.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{angebot.projektName}</div>
                        <div className="text-sm text-gray-500">{angebot.angebotNummer}</div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {angebot.kunde.firmenname}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {new Date(angebot.startDatum).toLocaleDateString('de-DE')} - {new Date(angebot.endeDatum).toLocaleDateString('de-DE')}
                      <div className="text-xs text-gray-400">{angebot.anzahlWochen} Wochen</div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {Number(angebot.gesamtSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusColors[angebot.status]}`}>
                        {statusLabels[angebot.status]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                      <Link
                        href={`/dashboard/angebote/${angebot.id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Anzeigen
                      </Link>
                      {angebot.status === 'ENTWURF' && (
                        <>
                          <span className="mx-2 text-gray-300">|</span>
                          <Link
                            href={`/dashboard/angebote/${angebot.id}/bearbeiten`}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            Bearbeiten
                          </Link>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-4xl mb-4">📝</p>
            <p className="text-gray-500 mb-4">Noch keine Angebote vorhanden</p>
            <Link
              href="/dashboard/angebote/neu"
              className="inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Erstes Angebot erstellen
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
