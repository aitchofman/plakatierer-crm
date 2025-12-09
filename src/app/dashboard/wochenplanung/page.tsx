'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Auftrag {
  id: string
  auftragNummer: string
  projektName: string
  kunde: {
    firmenname: string
  }
}

interface WochenPlanung {
  id: string
  kalenderwoche: number
  jahr: number
  wochenStart: string
  wochenEnde: string
  status: string
  createdAt: string
  auftrag: {
    auftragNummer: string
    projektName: string
    kunde: {
      firmenname: string
    }
  }
  _count: {
    zuweisungen: number
  }
}

export default function WochenplanungPage() {
  const [planungen, setPlanungen] = useState<WochenPlanung[]>([])
  const [auftraege, setAuftraege] = useState<Auftrag[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedAuftrag, setSelectedAuftrag] = useState('')
  const [creating, setCreating] = useState(false)

  // Aktuelle Kalenderwoche berechnen
  const getKalenderwoche = (date: Date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  }

  const heute = new Date()
  const aktuelleKW = getKalenderwoche(heute)
  const aktuellesJahr = heute.getFullYear()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [planungenRes, auftraegeRes] = await Promise.all([
        fetch('/api/wochenplanung'),
        fetch('/api/auftraege?status=OFFEN,IN_BEARBEITUNG')
      ])
      
      if (planungenRes.ok) {
        const data = await planungenRes.json()
        setPlanungen(data)
      }
      
      if (auftraegeRes.ok) {
        const data = await auftraegeRes.json()
        setAuftraege(data)
      }
    } catch (error) {
      console.error('Fehler beim Laden:', error)
    } finally {
      setLoading(false)
    }
  }

  const erstelleNeuePlanung = async () => {
    if (!selectedAuftrag) {
      alert('Bitte wählen Sie einen Auftrag aus')
      return
    }

    setCreating(true)
    try {
      const res = await fetch('/api/wochenplanung', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auftragId: selectedAuftrag,
          kalenderwoche: aktuelleKW,
          jahr: aktuellesJahr
        })
      })
      if (res.ok) {
        setShowModal(false)
        setSelectedAuftrag('')
        fetchData()
      } else {
        const error = await res.json()
        alert(error.error || 'Fehler beim Erstellen')
      }
    } catch (error) {
      console.error('Fehler:', error)
    } finally {
      setCreating(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      GEPLANT: 'bg-gray-100 text-gray-800',
      IN_ARBEIT: 'bg-yellow-100 text-yellow-800',
      ABGESCHLOSSEN: 'bg-green-100 text-green-800',
      ABGERECHNET: 'bg-blue-100 text-blue-800'
    }
    const labels: Record<string, string> = {
      GEPLANT: 'Geplant',
      IN_ARBEIT: 'In Arbeit',
      ABGESCHLOSSEN: 'Abgeschlossen',
      ABGERECHNET: 'Abgerechnet'
    }
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || 'bg-gray-100'}`}>
        {labels[status] || status}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Laden...</div>
      </div>
    )
  }

  return (
    <div>
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Wochenplanung</h1>
          <p className="mt-2 text-sm text-gray-700">
            Wöchentliche Zuweisung von Aufträgen an Plakatierer. Aktuelle KW: {aktuelleKW}/{aktuellesJahr}
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          <button
            onClick={() => setShowModal(true)}
            className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            Neue Wochenplanung
          </button>
        </div>
      </div>

      {/* Modal für neue Planung */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                Neue Wochenplanung für KW {aktuelleKW}/{aktuellesJahr}
              </h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Auftrag auswählen
                </label>
                <select
                  value={selectedAuftrag}
                  onChange={(e) => setSelectedAuftrag(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                >
                  <option value="">-- Auftrag wählen --</option>
                  {auftraege.map((auftrag) => (
                    <option key={auftrag.id} value={auftrag.id}>
                      {auftrag.auftragNummer} - {auftrag.kunde.firmenname}: {auftrag.projektName}
                    </option>
                  ))}
                </select>
              </div>

              {auftraege.length === 0 && (
                <p className="text-sm text-yellow-600 mb-4">
                  Keine offenen Aufträge vorhanden. Erstellen Sie zuerst einen Auftrag.
                </p>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowModal(false)
                    setSelectedAuftrag('')
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Abbrechen
                </button>
                <button
                  onClick={erstelleNeuePlanung}
                  disabled={!selectedAuftrag || creating}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? 'Erstelle...' : 'Erstellen'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {planungen.length === 0 ? (
        <div className="mt-8 text-center py-12 bg-white rounded-lg shadow">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-gray-900">Keine Wochenplanungen</h3>
          <p className="mt-1 text-sm text-gray-500">
            Erstellen Sie eine neue Wochenplanung für einen Auftrag.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <svg className="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
              </svg>
              Neue Wochenplanung
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 flow-root">
          <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                        Kalenderwoche
                      </th>
                      <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        Auftrag
                      </th>
                      <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        Kunde
                      </th>
                      <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        Status
                      </th>
                      <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        Zuweisungen
                      </th>
                      <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                        Zeitraum
                      </th>
                      <th className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                        <span className="sr-only">Aktionen</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {planungen.map((planung) => (
                      <tr key={planung.id}>
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                          KW {planung.kalenderwoche}/{planung.jahr}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {planung.auftrag.auftragNummer}
                          <br />
                          <span className="text-xs text-gray-400">{planung.auftrag.projektName}</span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {planung.auftrag.kunde.firmenname}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {getStatusBadge(planung.status)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {planung._count.zuweisungen} Zuweisung(en)
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {new Date(planung.wochenStart).toLocaleDateString('de-DE')} - {new Date(planung.wochenEnde).toLocaleDateString('de-DE')}
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                          <Link
                            href={`/dashboard/wochenplanung/${planung.id}`}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Bearbeiten
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
