'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Plakatierer {
  id: string
  personalNummer: string
  vorname: string
  nachname: string
  verguetungProPlakat: number
  aktiv: boolean
  regionen: {
    region: {
      id: string
      name: string
    }
  }[]
}

interface AuftragPosition {
  id: string
  anzahlPlakateSoll: number
  anzahlPlakateIst: number
  region: {
    id: string
    name: string
  }
  plakatFormat: {
    id: string
    name: string
    bezeichnung: string
  }
}

interface Zuweisung {
  id: string
  anzahlPlakateSoll: number
  anzahlPlakateIst: number | null
  status: string
  plakatierer: {
    id: string
    vorname: string
    nachname: string
    personalNummer: string
  }
  auftragPosition: {
    id: string
    region: {
      name: string
    }
    plakatFormat: {
      name: string
    }
  }
}

interface WochenPlanung {
  id: string
  kalenderwoche: number
  jahr: number
  wochenStart: string
  wochenEnde: string
  status: string
  zuweisungen: Zuweisung[]
}

interface Auftrag {
  id: string
  auftragNummer: string
  projektName: string
  status: string
  startDatum: string
  endeDatum: string
  anzahlWochen: number
  kunde: {
    id: string
    firmenname: string
  }
  positionen: AuftragPosition[]
  wochenPlanung: WochenPlanung[]
}

const statusLabels: Record<string, string> = {
  GEPLANT: 'Geplant',
  IN_ARBEIT: 'In Arbeit',
  ABGESCHLOSSEN: 'Abgeschlossen',
  ABGERECHNET: 'Abgerechnet',
}

const statusColors: Record<string, string> = {
  GEPLANT: 'bg-gray-100 text-gray-800',
  IN_ARBEIT: 'bg-yellow-100 text-yellow-800',
  ABGESCHLOSSEN: 'bg-green-100 text-green-800',
  ABGERECHNET: 'bg-blue-100 text-blue-800',
}

const zuweisungStatusLabels: Record<string, string> = {
  ZUGEWIESEN: 'Zugewiesen',
  IN_ARBEIT: 'In Arbeit',
  ERLEDIGT: 'Erledigt',
}

export default function AuftragWochenplanungPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [auftrag, setAuftrag] = useState<Auftrag | null>(null)
  const [plakatierer, setPlakatierer] = useState<Plakatierer[]>([])
  const [loading, setLoading] = useState(true)
  const [showNeueWocheModal, setShowNeueWocheModal] = useState(false)
  const [showZuweisungModal, setShowZuweisungModal] = useState(false)
  const [selectedWoche, setSelectedWoche] = useState<WochenPlanung | null>(null)
  const [neueWoche, setNeueWoche] = useState({ kalenderwoche: 1, jahr: new Date().getFullYear() })
  const [neueZuweisung, setNeueZuweisung] = useState({
    plakatiererId: '',
    auftragPositionId: '',
    anzahlPlakateSoll: 0
  })

  useEffect(() => {
    fetchData()
  }, [resolvedParams.id])

  const fetchData = async () => {
    try {
      const [auftragRes, plakatiererRes] = await Promise.all([
        fetch(`/api/auftraege/${resolvedParams.id}`),
        fetch('/api/plakatierer')
      ])

      if (auftragRes.ok) {
        const data = await auftragRes.json()
        setAuftrag(data)
        
        // Setze initiale KW basierend auf Auftragsdaten
        const startDate = new Date(data.startDatum)
        const kw = getKalenderwoche(startDate)
        setNeueWoche({ kalenderwoche: kw.week, jahr: kw.year })
      }

      if (plakatiererRes.ok) {
        const data = await plakatiererRes.json()
        setPlakatierer(data.filter((p: Plakatierer) => p.aktiv))
      }
    } catch (error) {
      console.error('Fehler beim Laden:', error)
    } finally {
      setLoading(false)
    }
  }

  const getKalenderwoche = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
    return { week, year: d.getUTCFullYear() }
  }

  const handleCreateWoche = async () => {
    if (!auftrag) return

    try {
      const res = await fetch('/api/wochenplanung', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auftragId: auftrag.id,
          kalenderwoche: neueWoche.kalenderwoche,
          jahr: neueWoche.jahr
        })
      })

      if (res.ok) {
        setShowNeueWocheModal(false)
        fetchData()
      } else {
        const error = await res.json()
        alert(error.error || 'Fehler beim Erstellen')
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const handleCreateZuweisung = async () => {
    if (!selectedWoche) return

    try {
      const res = await fetch(`/api/wochenplanung/${selectedWoche.id}/zuweisungen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(neueZuweisung)
      })

      if (res.ok) {
        setShowZuweisungModal(false)
        setNeueZuweisung({ plakatiererId: '', auftragPositionId: '', anzahlPlakateSoll: 0 })
        fetchData()
      } else {
        const error = await res.json()
        alert(error.error || 'Fehler beim Erstellen')
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const handleDeleteZuweisung = async (wocheId: string, zuweisungId: string) => {
    if (!confirm('Zuweisung wirklich löschen?')) return

    try {
      const res = await fetch(`/api/wochenplanung/${wocheId}/zuweisungen/${zuweisungId}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        fetchData()
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const handleUpdateWocheStatus = async (wocheId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/wochenplanung/${wocheId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (res.ok) {
        fetchData()
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const openZuweisungModal = (woche: WochenPlanung) => {
    setSelectedWoche(woche)
    setShowZuweisungModal(true)
  }

  // Filtere Plakatierer basierend auf der ausgewählten Position (Region)
  const getFilteredPlakatierer = () => {
    if (!neueZuweisung.auftragPositionId || !auftrag) return plakatierer

    const position = auftrag.positionen.find(p => p.id === neueZuweisung.auftragPositionId)
    if (!position) return plakatierer

    return plakatierer.filter(p => 
      p.regionen.some(r => r.region.id === position.region.id)
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Laden...</div>
      </div>
    )
  }

  if (!auftrag) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Auftrag nicht gefunden</h3>
        <Link href="/dashboard/auftraege" className="mt-4 text-indigo-600 hover:text-indigo-500">
          Zurück zur Übersicht
        </Link>
      </div>
    )
  }

  // Berechne verbleibende Plakate pro Position
  const getRemainingPlakate = (positionId: string) => {
    const position = auftrag.positionen.find(p => p.id === positionId)
    if (!position) return 0

    const zugewiesen = auftrag.wochenPlanung.reduce((sum, woche) => {
      return sum + woche.zuweisungen
        .filter(z => z.auftragPosition.id === positionId)
        .reduce((s, z) => s + z.anzahlPlakateSoll, 0)
    }, 0)

    return position.anzahlPlakateSoll - zugewiesen
  }

  return (
    <div>
      <div className="mb-6">
        <Link href={`/dashboard/auftraege/${auftrag.id}`} className="text-indigo-600 hover:text-indigo-500 text-sm">
          ← Zurück zum Auftrag
        </Link>
      </div>

      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Wochenplanung</h1>
          <p className="mt-1 text-gray-600">
            {auftrag.auftragNummer} - {auftrag.projektName}
          </p>
          <p className="text-sm text-gray-500">
            {auftrag.kunde.firmenname} | {auftrag.anzahlWochen} Wochen geplant
          </p>
        </div>
        <button
          onClick={() => setShowNeueWocheModal(true)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          + Neue Woche
        </button>
      </div>

      {/* Positionen Übersicht */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Positionen</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Region</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Format</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Gesamt</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Geplant</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Offen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {auftrag.positionen.map((pos) => {
                const remaining = getRemainingPlakate(pos.id)
                const planned = pos.anzahlPlakateSoll - remaining
                return (
                  <tr key={pos.id}>
                    <td className="px-4 py-3 text-sm">{pos.region.name}</td>
                    <td className="px-4 py-3 text-sm">{pos.plakatFormat.name || pos.plakatFormat.bezeichnung}</td>
                    <td className="px-4 py-3 text-sm text-right">{pos.anzahlPlakateSoll.toLocaleString('de-DE')}</td>
                    <td className="px-4 py-3 text-sm text-right">{planned.toLocaleString('de-DE')}</td>
                    <td className={`px-4 py-3 text-sm text-right font-medium ${remaining > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                      {remaining.toLocaleString('de-DE')}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wochen */}
      {auftrag.wochenPlanung.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-12 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-gray-900">Keine Wochen geplant</h3>
          <p className="mt-1 text-sm text-gray-500">
            Erstellen Sie die erste Wochenplanung für diesen Auftrag.
          </p>
          <button
            onClick={() => setShowNeueWocheModal(true)}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Erste Woche erstellen
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {auftrag.wochenPlanung.map((woche) => (
            <div key={woche.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    KW {woche.kalenderwoche} / {woche.jahr}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {new Date(woche.wochenStart).toLocaleDateString('de-DE')} - {new Date(woche.wochenEnde).toLocaleDateString('de-DE')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={woche.status}
                    onChange={(e) => handleUpdateWocheStatus(woche.id, e.target.value)}
                    className={`text-sm rounded-full px-3 py-1 font-medium border-0 ${statusColors[woche.status]}`}
                  >
                    <option value="GEPLANT">Geplant</option>
                    <option value="IN_ARBEIT">In Arbeit</option>
                    <option value="ABGESCHLOSSEN">Abgeschlossen</option>
                    <option value="ABGERECHNET">Abgerechnet</option>
                  </select>
                  <button
                    onClick={() => openZuweisungModal(woche)}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                  >
                    + Zuweisung
                  </button>
                </div>
              </div>

              {woche.zuweisungen.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">
                  Keine Zuweisungen für diese Woche
                </div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Plakatierer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Region / Format</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Soll</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Ist</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">Aktionen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {woche.zuweisungen.map((zuweisung) => (
                      <tr key={zuweisung.id}>
                        <td className="px-6 py-4 text-sm">
                          <div className="font-medium text-gray-900">
                            {zuweisung.plakatierer.vorname} {zuweisung.plakatierer.nachname}
                          </div>
                          <div className="text-gray-500">{zuweisung.plakatierer.personalNummer}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {zuweisung.auftragPosition.region.name} / {zuweisung.auftragPosition.plakatFormat.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-right">{zuweisung.anzahlPlakateSoll}</td>
                        <td className="px-6 py-4 text-sm text-right">{zuweisung.anzahlPlakateIst ?? '-'}</td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            zuweisung.status === 'ERLEDIGT' ? 'bg-green-100 text-green-800' :
                            zuweisung.status === 'IN_ARBEIT' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {zuweisungStatusLabels[zuweisung.status]}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-right">
                          <button
                            onClick={() => handleDeleteZuweisung(woche.id, zuweisung.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Löschen
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal: Neue Woche */}
      {showNeueWocheModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Neue Woche erstellen</h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kalenderwoche
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="53"
                    value={neueWoche.kalenderwoche}
                    onChange={e => setNeueWoche({ ...neueWoche, kalenderwoche: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Jahr
                  </label>
                  <input
                    type="number"
                    min="2020"
                    max="2030"
                    value={neueWoche.jahr}
                    onChange={e => setNeueWoche({ ...neueWoche, jahr: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowNeueWocheModal(false)}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Abbrechen
              </button>
              <button
                onClick={handleCreateWoche}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Erstellen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Neue Zuweisung */}
      {showZuweisungModal && selectedWoche && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">
              Neue Zuweisung für KW {selectedWoche.kalenderwoche}/{selectedWoche.jahr}
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Position (Region/Format)
                </label>
                <select
                  value={neueZuweisung.auftragPositionId}
                  onChange={e => setNeueZuweisung({ ...neueZuweisung, auftragPositionId: e.target.value, plakatiererId: '' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Bitte wählen...</option>
                  {auftrag.positionen.map(pos => {
                    const remaining = getRemainingPlakate(pos.id)
                    return (
                      <option key={pos.id} value={pos.id}>
                        {pos.region.name} / {pos.plakatFormat.name || pos.plakatFormat.bezeichnung} (Offen: {remaining})
                      </option>
                    )
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plakatierer
                </label>
                <select
                  value={neueZuweisung.plakatiererId}
                  onChange={e => setNeueZuweisung({ ...neueZuweisung, plakatiererId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  disabled={!neueZuweisung.auftragPositionId}
                >
                  <option value="">Bitte wählen...</option>
                  {getFilteredPlakatierer().map(p => (
                    <option key={p.id} value={p.id}>
                      {p.vorname} {p.nachname} ({p.personalNummer})
                    </option>
                  ))}
                </select>
                {neueZuweisung.auftragPositionId && getFilteredPlakatierer().length === 0 && (
                  <p className="mt-1 text-sm text-orange-600">
                    Keine Plakatierer für diese Region verfügbar
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Anzahl Plakate
                </label>
                <input
                  type="number"
                  min="1"
                  value={neueZuweisung.anzahlPlakateSoll}
                  onChange={e => setNeueZuweisung({ ...neueZuweisung, anzahlPlakateSoll: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                {neueZuweisung.auftragPositionId && (
                  <p className="mt-1 text-sm text-gray-500">
                    Noch offen: {getRemainingPlakate(neueZuweisung.auftragPositionId)} Plakate
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowZuweisungModal(false)
                  setNeueZuweisung({ plakatiererId: '', auftragPositionId: '', anzahlPlakateSoll: 0 })
                }}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Abbrechen
              </button>
              <button
                onClick={handleCreateZuweisung}
                disabled={!neueZuweisung.plakatiererId || !neueZuweisung.auftragPositionId || neueZuweisung.anzahlPlakateSoll <= 0}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                Erstellen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
