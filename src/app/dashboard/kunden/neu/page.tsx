'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NeuerKundePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const data = {
      firmenname: formData.get('firmenname'),
      ansprechpartner: formData.get('ansprechpartner') || null,
      email: formData.get('email'),
      telefon: formData.get('telefon') || null,
      strasse: formData.get('strasse') || null,
      plz: formData.get('plz') || null,
      stadt: formData.get('stadt') || null,
      rabattProzent: parseFloat(formData.get('rabattProzent') as string) || 0,
      zahlungszielTage: parseInt(formData.get('zahlungszielTage') as string) || 30,
      notizen: formData.get('notizen') || null,
    };

    try {
      const response = await fetch('/api/kunden', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Fehler beim Erstellen des Kunden');
      }

      const kunde = await response.json();
      router.push(`/dashboard/kunden/${kunde.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Neuer Kunde</h1>
          <p className="text-gray-600">Legen Sie einen neuen Kunden an</p>
        </div>
        <Link
          href="/dashboard/kunden"
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          ← Zurück zur Übersicht
        </Link>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="rounded-lg bg-white p-6 shadow">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Firmeninformationen */}
          <div className="md:col-span-2">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Firmeninformationen</h2>
          </div>

          <div>
            <label htmlFor="firmenname" className="block text-sm font-medium text-gray-700">
              Firmenname *
            </label>
            <input
              type="text"
              name="firmenname"
              id="firmenname"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="ansprechpartner" className="block text-sm font-medium text-gray-700">
              Ansprechpartner
            </label>
            <input
              type="text"
              name="ansprechpartner"
              id="ansprechpartner"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              E-Mail *
            </label>
            <input
              type="email"
              name="email"
              id="email"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="telefon" className="block text-sm font-medium text-gray-700">
              Telefon
            </label>
            <input
              type="tel"
              name="telefon"
              id="telefon"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Adresse */}
          <div className="md:col-span-2 pt-4 border-t">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Adresse</h2>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="strasse" className="block text-sm font-medium text-gray-700">
              Straße & Hausnummer
            </label>
            <input
              type="text"
              name="strasse"
              id="strasse"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="plz" className="block text-sm font-medium text-gray-700">
              PLZ
            </label>
            <input
              type="text"
              name="plz"
              id="plz"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="stadt" className="block text-sm font-medium text-gray-700">
              Stadt
            </label>
            <input
              type="text"
              name="stadt"
              id="stadt"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Konditionen */}
          <div className="md:col-span-2 pt-4 border-t">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Konditionen</h2>
          </div>

          <div>
            <label htmlFor="rabattProzent" className="block text-sm font-medium text-gray-700">
              Rabatt (%)
            </label>
            <input
              type="number"
              name="rabattProzent"
              id="rabattProzent"
              min="0"
              max="100"
              step="0.01"
              defaultValue="0"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="zahlungszielTage" className="block text-sm font-medium text-gray-700">
              Zahlungsziel (Tage)
            </label>
            <input
              type="number"
              name="zahlungszielTage"
              id="zahlungszielTage"
              min="0"
              defaultValue="30"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Notizen */}
          <div className="md:col-span-2 pt-4 border-t">
            <label htmlFor="notizen" className="block text-sm font-medium text-gray-700">
              Notizen
            </label>
            <textarea
              name="notizen"
              id="notizen"
              rows={3}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Link
            href="/dashboard/kunden"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Abbrechen
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Wird gespeichert...' : 'Kunde anlegen'}
          </button>
        </div>
      </form>
    </div>
  );
}
