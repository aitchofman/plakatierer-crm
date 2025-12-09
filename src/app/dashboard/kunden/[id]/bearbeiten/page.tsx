'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { use } from 'react';

interface Kunde {
  id: string;
  kundennummer: string;
  firmenname: string;
  ansprechpartner: string | null;
  email: string;
  telefon: string | null;
  strasse: string | null;
  plz: string | null;
  stadt: string | null;
  rabattProzent: number;
  zahlungszielTage: number;
  notizen: string | null;
  aktiv: boolean;
}

export default function KundeBearbeitenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [kunde, setKunde] = useState<Kunde | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadKunde() {
      try {
        const response = await fetch(`/api/kunden/${id}`);
        if (!response.ok) {
          throw new Error('Kunde nicht gefunden');
        }
        const data = await response.json();
        setKunde(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Fehler beim Laden');
      } finally {
        setIsLoading(false);
      }
    }
    loadKunde();
  }, [id]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSaving(true);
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
      aktiv: formData.get('aktiv') === 'on',
    };

    try {
      const response = await fetch(`/api/kunden/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Fehler beim Speichern');
      }

      router.push(`/dashboard/kunden/${id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">Wird geladen...</div>
      </div>
    );
  }

  if (!kunde) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error || 'Kunde nicht gefunden'}</p>
        <Link href="/dashboard/kunden" className="mt-4 text-blue-600 hover:underline">
          Zurück zur Übersicht
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href={`/dashboard/kunden/${id}`}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← Zurück
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-2">Kunde bearbeiten</h1>
          <p className="text-gray-600">{kunde.firmenname} ({kunde.kundennummer})</p>
        </div>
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
              defaultValue={kunde.firmenname}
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
              defaultValue={kunde.ansprechpartner || ''}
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
              defaultValue={kunde.email}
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
              defaultValue={kunde.telefon || ''}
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
              defaultValue={kunde.strasse || ''}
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
              defaultValue={kunde.plz || ''}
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
              defaultValue={kunde.stadt || ''}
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
              defaultValue={Number(kunde.rabattProzent)}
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
              defaultValue={kunde.zahlungszielTage}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Status */}
          <div className="md:col-span-2 pt-4 border-t">
            <div className="flex items-center">
              <input
                type="checkbox"
                name="aktiv"
                id="aktiv"
                defaultChecked={kunde.aktiv}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="aktiv" className="ml-2 text-sm font-medium text-gray-700">
                Kunde ist aktiv
              </label>
            </div>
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
              defaultValue={kunde.notizen || ''}
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Link
            href={`/dashboard/kunden/${id}`}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Abbrechen
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isSaving ? 'Wird gespeichert...' : 'Speichern'}
          </button>
        </div>
      </form>
    </div>
  );
}
