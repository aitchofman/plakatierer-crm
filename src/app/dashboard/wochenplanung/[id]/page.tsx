'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'

interface Position {
  id: string
  anzahl: number
  plakatFormat: {
    id: string
    bezeichnung: string
  }
  region: {
    id: string
    name: string
  }
}

interface Auftrag {
  id: string
  auftragsnummer: string
  kunde: {
    id: string
    firmenname: string
  }
  positionen: Position[]
}

interface Plakatierer {
  id: string
  vorname: string
  nachname: string
  regionen: {
    region: {
      id: string
      name: string
    }
  }[]
}

interface Zuweisung {
  id: string
  anzahlPlakate: number
  plakatierer: {
    id: string
    vorname: string
    nachname: string
  }
  auftragPosition: {
    id: string
    anzahl: number
    auftrag: {
      auftragsnummer: string
      kunde: {
        firmenname: string
      }
    }
    plakatFormat: {
      bezeichnung: string
    }
    region: {
      name: string
    }
  }
}

interface WochenPlanung {
  id: string
  kalenderwoche: number
  jahr: number
  status: string
  zuweisungen: Zuweisung[]
}

export default function WochenplanungDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const [planung, setPlanung] = useState<WochenPlanung | null>(null)
  const [auftraege, setAuftraege] = useState<Auftrag[]>([])
  const [plakatierer, setPlakatierer] = useState<Plakatierer[]>([])
  const [loading, setLoading] = useState(true)
  
  // Formular für neue Zuweisung
  const [selectedPosition, setSelectedPosition] = useState('')
  const [selectedPlakatierer, setSelectedPlakatierer] = useState('')
  const [anzahl, setAnzahl] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchData()
  }, [resolvedParams.id])

  const fetchData = async () => {
    try {
      const [planungRes, auftraegeRes, plakatiererRes] = await Promise.all([
        fetch(`/api/wochenplanung/${resolvedParams.id}`),
        fetch('/api/auftraege?status=IN_BEARBEITUNG'),
        fetch('/api/plakatierer')
      ])

      if (planungRes.ok) {
        const data = await planungRes.json()
        setPlanung(data)
      }

      if (auftraegeRes.ok) {
        const data = await auftraegeRes.json()
        setAuftraege(data)
      }

      if (plakatiererRes.ok) {
        const data = await plakatiererRes.json()
        setPlakatierer(data)
      }
    } catch (error) {
      console.error('Fehler beim Laden:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleZuweisungErstellen = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPosition || !selectedPlakatierer || !anzahl) return

    setSaving(true)
    try {
      const res = await fetch(`/api/wochenplanung/${resolvedParams.id}/zuweisungen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auftragPositionId: selectedPosition,
          plakatierId: selectedPlakatierer,
          anzahlPlakate: parseInt(anzahl)
        })
      })

      if (res.ok) {
        // Reset form
        setSelectedPosition('')
        setSelectedPlakatierer('')
        setAnzahl('')
        fetchData()
      } else {
        const error = await res.json()
        alert(error.error || 'Fehler beim Erstellen')
      }
    } catch (error) {
      console.error('Fehler:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleZuweisungLoeschen = async (zuweisungId: string) => {
    if (!confirm('Zuweisung wirklich löschen?')) return

    try {
      const res = await fetch(`/api/wochenplanung/${resolvedParams.id}/zuweisungen/${zuweisungId}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        fetchData()
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const handleStatusAendern = async (neuerStatus: string) => {
    try {
      const res = await fetch(`/api/wochenplanung/${resolvedParams.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: neuerStatus })
      })
      if (res.ok) {
        fetchData()
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      ENTWURF: 'bg-gray-100 text-gray-800',
      AKTIV: 'bg-green-100 text-green-800',
      ABGESCHLOSSEN: 'bg-blue-100 text-blue-800'
    }
    const labels: Record<string, string> = {
      ENTWURF: 'Entwurf',
      AKTIV: 'Aktiv',
      ABGESCHLOSSEN: 'Abgeschlossen'
    }
    return (
      <span className={`px-3 py-1 text-sm font-medium rounded-full ${styles[status] || 'bg-gray-100'}`}>
        {labels[status] || status}
      </span>
    )
  }

  // Alle Positionen aus allen Aufträgen sammeln
  const allePositionen = auftraege.flatMap(auftrag => 
    auftrag.positionen.map(pos => ({
      ...pos,
      auftrag: {
        id: auftrag.id,
        auftragsnummer: auftrag.auftragsnummer,
        kunde: auftrag.kunde
      }
    }))
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Laden...</div>
      </div>
    )
  }

  if (!planung) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Wochenplanung nicht gefunden</h3>
        <Link href="/dashboard/wochenplanung" className="mt-4 text-indigo-600 hover:text-indigo-500">
          Zurück zur Übersicht
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/dashboard/wochenplanung" className="text-indigo-600 hover:text-indigo-500 text-sm">
          ← Zurück zur Übersicht
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Wochenplanung KW {planung.kalenderwoche}/{planung.jahr}
            </h1>
            <div className="mt-2">
              {getStatusBadge(planung.status)}
            </div>
          </div>
          <div className="flex gap-2">
            {planung.status === 'ENTWURF' && (
              <button
                onClick={() => handleStatusAendern('AKTIV')}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Aktivieren
              </button>
            )}
            {planung.status === 'AKTIV' && (
              <button
                onClick={() => handleStatusAendern('ABGESCHLOSSEN')}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Abschließen
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Neue Zuweisung erstellen */}
      {planung.status !== 'ABGESCHLOSSEN' && (
        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Neue Zuweisung</h2>
          <form onSubmit={handleZuweisungErstellen} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Auftragsposition
              </label>
              <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value)}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              >
                <option value="">Bitte wählen...</option>
                {allePositionen.map((pos) => (
                  <option key={pos.id} value={pos.id}>
                    {pos.auftrag.auftragsnummer} - {pos.auftrag.kunde.firmenname} - {pos.plakatFormat.bezeichnung} ({pos.region.name}) - {pos.anzahl} Stk.
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Plakatierer
              </label>
              <select
                value={selectedPlakatierer}
                onChange={(e) => setSelectedPlakatierer(e.target.value)}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              >
                <option value="">Bitte wählen...</option>
                {plakatierer.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.vorname} {p.nachname} ({p.regionen.map(r => r.region.name).join(', ')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Anzahl Plakate
              </label>
              <input
                type="number"
                value={anzahl}
                onChange={(e) => setAnzahl(e.target.value)}
                min="1"
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
              >
                {saving ? 'Speichern...' : 'Zuweisen'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bestehende Zuweisungen */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Zuweisungen ({planung.zuweisungen.length})
          </h2>
        </div>
        
        {planung.zuweisungen.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            Noch keine Zuweisungen für diese Woche.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plakatierer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Auftrag
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Format / Region
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Anzahl
                </th>
                {planung.status !== 'ABGESCHLOSSEN' && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aktionen
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {planung.zuweisungen.map((zuweisung) => (
                <tr key={zuweisung.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {zuweisung.plakatierer.vorname} {zuweisung.plakatierer.nachname}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {zuweisung.auftragPosition.auftrag.auftragsnummer} - {zuweisung.auftragPosition.auftrag.kunde.firmenname}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {zuweisung.auftragPosition.plakatFormat.bezeichnung} / {zuweisung.auftragPosition.region.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {zuweisung.anzahlPlakate} Plakate
                  </td>
                  {planung.status !== 'ABGESCHLOSSEN' && (
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleZuweisungLoeschen(zuweisung.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Löschen
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Zusammenfassung pro Plakatierer */}
      {planung.zuweisungen.length > 0 && (
        <div className="mt-6 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Zusammenfassung pro Plakatierer</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(
              planung.zuweisungen.reduce((acc, z) => {
                const key = `${z.plakatierer.vorname} ${z.plakatierer.nachname}`
                if (!acc[key]) acc[key] = 0
                acc[key] += z.anzahlPlakate
                return acc
              }, {} as Record<string, number>)
            ).map(([name, anzahl]) => (
              <div key={name} className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm font-medium text-gray-500">{name}</div>
                <div className="text-2xl font-bold text-gray-900">{anzahl} Plakate</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
