'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface Kunde {
  id: string;
  kundennummer: string;
  firmenname: string;
  rabattProzent: number;
}

interface Region {
  id: string;
  name: string;
}

interface PlakatFormat {
  id: string;
  name: string;
  standardPreis: number;
}

interface Position {
  regionId: string;
  plakatFormatId: string;
  anzahlPlakate: number;
  preisProPlakat: number;
}

export default function NeuesAngebotPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const kundeIdParam = searchParams.get('kundeId');

  const [kunden, setKunden] = useState<Kunde[]>([]);
  const [regionen, setRegionen] = useState<Region[]>([]);
  const [formate, setFormate] = useState<PlakatFormat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [kundeId, setKundeId] = useState(kundeIdParam || '');
  const [projektName, setProjektName] = useState('');
  const [projektBeschreibung, setProjektBeschreibung] = useState('');
  const [startDatum, setStartDatum] = useState('');
  const [anzahlWochen, setAnzahlWochen] = useState(7);
  const [positionen, setPositionen] = useState<Position[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [kundenRes, regionenRes, formateRes] = await Promise.all([
          fetch('/api/kunden'),
          fetch('/api/regionen'),
          fetch('/api/plakat-formate'),
        ]);

        if (!kundenRes.ok || !regionenRes.ok || !formateRes.ok) {
          throw new Error('Fehler beim Laden der Daten');
        }

        setKunden(await kundenRes.json());
        setRegionen(await regionenRes.json());
        setFormate(await formateRes.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Fehler beim Laden');
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const selectedKunde = kunden.find(k => k.id === kundeId);
  const rabatt = selectedKunde ? Number(selectedKunde.rabattProzent) : 0;

  const bruttoSumme = positionen.reduce((sum, pos) => {
    return sum + pos.anzahlPlakate * pos.preisProPlakat;
  }, 0);

  const rabattBetrag = bruttoSumme * (rabatt / 100);
  const nettoSumme = bruttoSumme - rabattBetrag;
  const mwstBetrag = nettoSumme * 0.19;
  const gesamtSumme = nettoSumme + mwstBetrag;

  function addPosition() {
    if (regionen.length === 0 || formate.length === 0) return;
    const defaultFormat = formate[0];
    setPositionen([...positionen, {
      regionId: regionen[0].id,
      plakatFormatId: defaultFormat.id,
      anzahlPlakate: 100,
      preisProPlakat: Number(defaultFormat.standardPreis),
    }]);
  }

  function updatePosition(index: number, field: keyof Position, value: string | number) {
    const newPositionen = [...positionen];
    if (field === 'plakatFormatId') {
      const format = formate.find(f => f.id === value);
      newPositionen[index] = {
        ...newPositionen[index],
        [field]: value,
        preisProPlakat: format ? Number(format.standardPreis) : newPositionen[index].preisProPlakat,
      };
    } else {
      newPositionen[index] = { ...newPositionen[index], [field]: value };
    }
    setPositionen(newPositionen);
  }

  function removePosition(index: number) {
    setPositionen(positionen.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (positionen.length === 0) {
      setError('Bitte fügen Sie mindestens eine Position hinzu');
      return;
    }

    setIsSaving(true);
    setError(null);

    const endDatum = new Date(startDatum);
    endDatum.setDate(endDatum.getDate() + anzahlWochen * 7);

    try {
      const response = await fetch('/api/angebote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kundeId,
          projektName,
          projektBeschreibung: projektBeschreibung || null,
          startDatum,
          endeDatum: endDatum.toISOString().split('T')[0],
          anzahlWochen,
          positionen: positionen.map(pos => ({
            ...pos,
            gesamtPreis: pos.anzahlPlakate * pos.preisProPlakat,
          })),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Fehler beim Erstellen');
      }

      const angebot = await response.json();
      router.push(`/dashboard/angebote/${angebot.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <div className="text-center py-12 text-gray-500">Wird geladen...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Neues Angebot</h1>
          <p className="text-gray-600">Erstellen Sie ein neues Angebot für einen Kunden</p>
        </div>
        <Link href="/dashboard/angebote" className="text-sm text-gray-600 hover:text-gray-900">
          ← Zurück zur Übersicht
        </Link>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Kundendaten */}
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Kunde & Projekt</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Kunde *</label>
              <select
                value={kundeId}
                onChange={(e) => setKundeId(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Kunde auswählen...</option>
                {kunden.map((kunde) => (
                  <option key={kunde.id} value={kunde.id}>
                    {kunde.firmenname} ({kunde.kundennummer})
                  </option>
                ))}
              </select>
              {selectedKunde && rabatt > 0 && (
                <p className="mt-1 text-sm text-green-600">Kundenrabatt: {rabatt}%</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Projektname *</label>
              <input
                type="text"
                value={projektName}
                onChange={(e) => setProjektName(e.target.value)}
                required
                placeholder="z.B. Kinofilm 'Avatar 3'"
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Beschreibung</label>
              <textarea
                value={projektBeschreibung}
                onChange={(e) => setProjektBeschreibung(e.target.value)}
                rows={2}
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Startdatum *</label>
              <input
                type="date"
                value={startDatum}
                onChange={(e) => setStartDatum(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Anzahl Wochen *</label>
              <input
                type="number"
                value={anzahlWochen}
                onChange={(e) => setAnzahlWochen(parseInt(e.target.value) || 1)}
                min="1"
                max="52"
                required
                className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Positionen */}
        <div className="rounded-lg bg-white p-6 shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">Positionen</h2>
            <button
              type="button"
              onClick={addPosition}
              className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
            >
              + Position hinzufügen
            </button>
          </div>

          {positionen.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Region</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Format</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Anzahl</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Preis/Stk.</th>
                    <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Gesamt</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {positionen.map((pos, index) => (
                    <tr key={index}>
                      <td className="px-4 py-2">
                        <select
                          value={pos.regionId}
                          onChange={(e) => updatePosition(index, 'regionId', e.target.value)}
                          className="w-full rounded border-gray-300 text-sm"
                        >
                          {regionen.map((region) => (
                            <option key={region.id} value={region.id}>{region.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <select
                          value={pos.plakatFormatId}
                          onChange={(e) => updatePosition(index, 'plakatFormatId', e.target.value)}
                          className="w-full rounded border-gray-300 text-sm"
                        >
                          {formate.map((format) => (
                            <option key={format.id} value={format.id}>{format.name}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={pos.anzahlPlakate}
                          onChange={(e) => updatePosition(index, 'anzahlPlakate', parseInt(e.target.value) || 0)}
                          min="1"
                          className="w-24 rounded border-gray-300 text-sm"
                        />
                      </td>
                      <td className="px-4 py-2">
                        <input
                          type="number"
                          value={pos.preisProPlakat}
                          onChange={(e) => updatePosition(index, 'preisProPlakat', parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                          className="w-24 rounded border-gray-300 text-sm"
                        />
                      </td>
                      <td className="px-4 py-2 text-right font-medium">
                        {(pos.anzahlPlakate * pos.preisProPlakat).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                      </td>
                      <td className="px-4 py-2">
                        <button
                          type="button"
                          onClick={() => removePosition(index)}
                          className="text-red-600 hover:text-red-800"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Keine Positionen hinzugefügt. Klicken Sie auf "+ Position hinzufügen".
            </p>
          )}
        </div>

        {/* Zusammenfassung */}
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Zusammenfassung</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Bruttosumme:</span>
              <span>{bruttoSumme.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
            </div>
            {rabatt > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Rabatt ({rabatt}%):</span>
                <span>-{rabattBetrag.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Nettosumme:</span>
              <span>{nettoSumme.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">MwSt. (19%):</span>
              <span>{mwstBetrag.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-lg font-bold">
              <span>Gesamtsumme:</span>
              <span>{gesamtSumme.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-3">
          <Link
            href="/dashboard/angebote"
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Abbrechen
          </Link>
          <button
            type="submit"
            disabled={isSaving || positionen.length === 0}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isSaving ? 'Wird gespeichert...' : 'Angebot erstellen'}
          </button>
        </div>
      </form>
    </div>
  );
}
