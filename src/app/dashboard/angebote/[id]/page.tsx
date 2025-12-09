import { db } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AngebotActions } from './actions';

async function getAngebot(id: string) {
  return db.angebot.findUnique({
    where: { id },
    include: {
      kunde: true,
      positionen: {
        include: {
          region: true,
          plakatFormat: true,
        },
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

export default async function AngebotDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const angebot = await getAngebot(id);

  if (!angebot) {
    notFound();
  }

  const totalPlakate = angebot.positionen.reduce((sum, pos) => sum + pos.anzahlPlakate, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/dashboard/angebote" className="text-sm text-gray-600 hover:text-gray-900">
            ← Zurück zur Übersicht
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">{angebot.projektName}</h1>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-gray-600">{angebot.angebotNummer}</span>
            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${statusColors[angebot.status]}`}>
              {statusLabels[angebot.status]}
            </span>
          </div>
        </div>
        <AngebotActions angebotId={angebot.id} status={angebot.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Hauptinhalt */}
        <div className="lg:col-span-2 space-y-6">
          {/* Kunde */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Kunde</h2>
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">{angebot.kunde.firmenname}</p>
                <p className="text-sm text-gray-500">{angebot.kunde.kundennummer}</p>
                {angebot.kunde.ansprechpartner && (
                  <p className="text-sm text-gray-500 mt-2">{angebot.kunde.ansprechpartner}</p>
                )}
                <p className="text-sm text-gray-500">{angebot.kunde.email}</p>
              </div>
              <Link
                href={`/dashboard/kunden/${angebot.kunde.id}`}
                className="text-sm text-blue-600 hover:underline"
              >
                Zum Kunden →
              </Link>
            </div>
          </div>

          {/* Zeitraum */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Zeitraum</h2>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">Startdatum</p>
                <p className="font-medium">{new Date(angebot.startDatum).toLocaleDateString('de-DE')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Enddatum</p>
                <p className="font-medium">{new Date(angebot.endeDatum).toLocaleDateString('de-DE')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Laufzeit</p>
                <p className="font-medium">{angebot.anzahlWochen} Wochen</p>
              </div>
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
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Anzahl</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Preis/Stk.</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Gesamt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {angebot.positionen.map((pos) => (
                    <tr key={pos.id}>
                      <td className="px-4 py-3 text-sm">{pos.region.name}</td>
                      <td className="px-4 py-3 text-sm">{pos.plakatFormat.name}</td>
                      <td className="px-4 py-3 text-sm text-right">{pos.anzahlPlakate.toLocaleString('de-DE')}</td>
                      <td className="px-4 py-3 text-sm text-right">
                        {Number(pos.preisProPlakat).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium">
                        {Number(pos.gesamtPreis).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={2} className="px-4 py-3 text-sm font-medium">Gesamt</td>
                    <td className="px-4 py-3 text-sm text-right font-medium">{totalPlakate.toLocaleString('de-DE')}</td>
                    <td></td>
                    <td className="px-4 py-3 text-sm text-right font-medium">
                      {Number(angebot.bruttoSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Beschreibung */}
          {angebot.projektBeschreibung && (
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold mb-4">Beschreibung</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{angebot.projektBeschreibung}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Preisübersicht */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Preisübersicht</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Bruttosumme:</span>
                <span>{Number(angebot.bruttoSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
              {Number(angebot.rabattProzent) > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Rabatt ({Number(angebot.rabattProzent)}%):</span>
                  <span>-{Number(angebot.rabattBetrag).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Nettosumme:</span>
                <span>{Number(angebot.nettoSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">MwSt. ({Number(angebot.mwstSatz)}%):</span>
                <span>{Number(angebot.mwstBetrag).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
              <div className="flex justify-between border-t pt-3 text-lg font-bold">
                <span>Gesamtsumme:</span>
                <span>{Number(angebot.gesamtSumme).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
            </div>
          </div>

          {/* Gültigkeit */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Gültigkeit</h2>
            <p className="text-sm text-gray-600">Gültig bis:</p>
            <p className="font-medium">{new Date(angebot.gueltigBis).toLocaleDateString('de-DE')}</p>
            {new Date(angebot.gueltigBis) < new Date() && angebot.status === 'GESENDET' && (
              <p className="mt-2 text-sm text-red-600">⚠️ Angebot ist abgelaufen</p>
            )}
          </div>

          {/* Metadaten */}
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Details</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Erstellt am:</span>
                <span>{new Date(angebot.createdAt).toLocaleDateString('de-DE')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Zuletzt geändert:</span>
                <span>{new Date(angebot.updatedAt).toLocaleDateString('de-DE')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
