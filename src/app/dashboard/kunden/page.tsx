import { db } from '@/lib/db';
import Link from 'next/link';
import { ModernCard, ModernCardHeader, ModernCardContent, ModernTable, ModernTableHead, ModernTableBody, ModernTableRow, ModernTableCell, StatusBadge } from '@/components/ui';

async function getKunden() {
  return db.kunde.findMany({
    orderBy: { firmenname: 'asc' },
    select: {
      id: true,
      kundennummer: true,
      firmenname: true,
      ansprechpartner: true,
      email: true,
      telefon: true,
      stadt: true,
      rabattProzent: true,
      aktiv: true,
      _count: {
        select: {
          auftraege: true,
          angebote: true,
        },
      },
    },
  });
}

export default async function KundenPage() {
  const kunden = await getKunden();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kunden</h1>
          <p className="text-gray-600">Verwalten Sie Ihre Kundendaten</p>
        </div>
        <Link
          href="/dashboard/kunden/neu"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Neuer Kunde
        </Link>
      </div>

      <div className="rounded-lg bg-white shadow">
        {kunden.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Kunde
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Kontakt
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Stadt
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Rabatt
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Aufträge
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
                {kunden.map((kunde) => (
                  <tr key={kunde.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{kunde.firmenname}</div>
                        <div className="text-sm text-gray-500">{kunde.kundennummer}</div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div>
                        <div className="text-sm text-gray-900">{kunde.ansprechpartner || '-'}</div>
                        <div className="text-sm text-gray-500">{kunde.email}</div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {kunde.stadt || '-'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {Number(kunde.rabattProzent) > 0 ? `${kunde.rabattProzent}%` : '-'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {kunde._count.auftraege}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          kunde.aktiv
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {kunde.aktiv ? 'Aktiv' : 'Inaktiv'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                      <Link
                        href={`/dashboard/kunden/${kunde.id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Anzeigen
                      </Link>
                      <span className="mx-2 text-gray-300">|</span>
                      <Link
                        href={`/dashboard/kunden/${kunde.id}/bearbeiten`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Bearbeiten
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-gray-500 mb-4">Noch keine Kunden vorhanden</p>
            <Link
              href="/dashboard/kunden/neu"
              className="inline-block rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Ersten Kunden anlegen
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
