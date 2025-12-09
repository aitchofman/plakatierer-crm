import { db } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DeleteKundeButton } from './delete-button';

async function getKunde(id: string) {
  const kunde = await db.kunde.findUnique({
    where: { id },
    include: {
      angebote: {
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          angebotNummer: true,
          projektName: true,
          status: true,
          gesamtSumme: true,
          createdAt: true,
        },
      },
      auftraege: {
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          auftragNummer: true,
          projektName: true,
          status: true,
          gesamtSumme: true,
          createdAt: true,
        },
      },
      _count: {
        select: {
          angebote: true,
          auftraege: true,
          rechnungen: true,
        },
      },
    },
  });

  return kunde;
}

export default async function KundeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const kunde = await getKunde(id);

  if (!kunde) {
    notFound();
  }

  const statusLabels: Record<string, string> = {
    ENTWURF: 'Entwurf',
    GESENDET: 'Gesendet',
    ANGENOMMEN: 'Angenommen',
    ABGELEHNT: 'Abgelehnt',
    ABGELAUFEN: 'Abgelaufen',
    OFFEN: 'Offen',
    IN_BEARBEITUNG: 'In Bearbeitung',
    ABGESCHLOSSEN: 'Abgeschlossen',
    STORNIERT: 'Storniert',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard/kunden"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← Zurück zur Übersicht
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">{kunde.firmenname}</h1>
          <p className="text-gray-600">Kundennummer: {kunde.kundennummer}</p>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/dashboard/angebote/neu?kundeId=${kunde.id}`}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            Neues Angebot
          </Link>
          <Link
            href={`/dashboard/kunden/${kunde.id}/bearbeiten`}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Bearbeiten
          </Link>
          <DeleteKundeButton kundeId={kunde.id} kundeName={kunde.firmenname} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Kundeninformationen */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Kontaktinformationen</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Ansprechpartner</dt>
                <dd className="text-gray-900">{kunde.ansprechpartner || '-'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">E-Mail</dt>
                <dd className="text-gray-900">
                  <a href={`mailto:${kunde.email}`} className="text-blue-600 hover:underline">
                    {kunde.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Telefon</dt>
                <dd className="text-gray-900">{kunde.telefon || '-'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd>
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                      kunde.aktiv ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {kunde.aktiv ? 'Aktiv' : 'Inaktiv'}
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Adresse</h2>
            <address className="not-italic text-gray-900">
              {kunde.strasse && <p>{kunde.strasse}</p>}
              {(kunde.plz || kunde.stadt) && (
                <p>
                  {kunde.plz} {kunde.stadt}
                </p>
              )}
              <p>{kunde.land}</p>
            </address>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Konditionen</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Rabatt</dt>
                <dd className="text-gray-900">{Number(kunde.rabattProzent)}%</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Zahlungsziel</dt>
                <dd className="text-gray-900">{kunde.zahlungszielTage} Tage</dd>
              </div>
            </dl>
          </div>

          {kunde.notizen && (
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="text-lg font-semibold mb-4">Notizen</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{kunde.notizen}</p>
            </div>
          )}
        </div>

        {/* Sidebar mit Statistiken */}
        <div className="space-y-6">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="text-lg font-semibold mb-4">Übersicht</h2>
            <dl className="space-y-4">
              <div className="flex justify-between">
                <dt className="text-gray-500">Angebote</dt>
                <dd className="font-medium">{kunde._count.angebote}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Aufträge</dt>
                <dd className="font-medium">{kunde._count.auftraege}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Rechnungen</dt>
                <dd className="font-medium">{kunde._count.rechnungen}</dd>
              </div>
            </dl>
          </div>

          {/* Letzte Angebote */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Letzte Angebote</h2>
              <Link
                href={`/dashboard/angebote?kundeId=${kunde.id}`}
                className="text-sm text-blue-600 hover:underline"
              >
                Alle →
              </Link>
            </div>
            {kunde.angebote.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {kunde.angebote.map((angebot) => (
                  <li key={angebot.id} className="py-2">
                    <Link
                      href={`/dashboard/angebote/${angebot.id}`}
                      className="block hover:bg-gray-50 -mx-2 px-2 py-1 rounded"
                    >
                      <p className="font-medium text-sm">{angebot.projektName}</p>
                      <p className="text-xs text-gray-500">
                        {angebot.angebotNummer} • {statusLabels[angebot.status]}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">Keine Angebote</p>
            )}
          </div>

          {/* Letzte Aufträge */}
          <div className="rounded-lg bg-white p-6 shadow">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Letzte Aufträge</h2>
              <Link
                href={`/dashboard/auftraege?kundeId=${kunde.id}`}
                className="text-sm text-blue-600 hover:underline"
              >
                Alle →
              </Link>
            </div>
            {kunde.auftraege.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {kunde.auftraege.map((auftrag) => (
                  <li key={auftrag.id} className="py-2">
                    <Link
                      href={`/dashboard/auftraege/${auftrag.id}`}
                      className="block hover:bg-gray-50 -mx-2 px-2 py-1 rounded"
                    >
                      <p className="font-medium text-sm">{auftrag.projektName}</p>
                      <p className="text-xs text-gray-500">
                        {auftrag.auftragNummer} • {statusLabels[auftrag.status]}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">Keine Aufträge</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
