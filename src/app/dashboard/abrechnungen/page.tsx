'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Abrechnung {
  id: string
  monat: number
  jahr: number
  status: string
  gesamtbetrag: number
  erstelltAm: string
  plakatierer: {
    id: string
    vorname: string
    nachname: string
  }
  _count: {
    positionen: number
  }
}

export default function AbrechnungenPage() {
  const [abrechnungen, setAbrechnungen] = useState<Abrechnung[]>([])
  const [loading, setLoading] = useState(true)

  const heute = new Date()
  const aktuellerMonat = heute.getMonth() + 1
  const aktuellesJahr = heute.getFullYear()

  useEffect(() => {
    fetchAbrechnungen()
  }, [])

  const fetchAbrechnungen = async () => {
    try {
      const res = await fetch('/api/abrechnungen')
      if (res.ok) {
        const data = await res.json()
        setAbrechnungen(data)
      }
    } catch (error) {
      console.error('Fehler beim Laden:', error)
    } finally {
      setLoading(false)
    }
  }

  const erstelleNeueAbrechnung = async () => {
    try {
      const res = await fetch('/api/abrechnungen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monat: aktuellerMonat,
          jahr: aktuellesJahr
        })
      })
      if (res.ok) {
        fetchAbrechnungen()
      } else {
        const error = await res.json()
        alert(error.error || 'Fehler beim Erstellen')
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      ENTWURF: 'bg-gray-100 text-gray-800',
      FREIGEGEBEN: 'bg-yellow-100 text-yellow-800',
      BEZAHLT: 'bg-green-100 text-green-800'
    }
    const labels: Record<string, string> = {
      ENTWURF: 'Entwurf',
      FREIGEGEBEN: 'Freigegeben',
      BEZAHLT: 'Bezahlt'
    }
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || 'bg-gray-100'}`}>
        {labels[status] || status}
      </span>
    )
  }

  const getMonatName = (monat: number) => {
    const monate = ['', 'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
    return monate[monat]
  }

  // Gruppiere nach Monat/Jahr
  const gruppiertNachMonat = abrechnungen.reduce((acc, abr) => {
    const key = `${abr.monat}/${abr.jahr}`
    if (!acc[key]) {
      acc[key] = {
        monat: abr.monat,
        jahr: abr.jahr,
        abrechnungen: [],
        gesamtbetrag: 0
      }
    }
    acc[key].abrechnungen.push(abr)
    acc[key].gesamtbetrag += abr.gesamtbetrag
    return acc
  }, {} as Record<string, { monat: number; jahr: number; abrechnungen: Abrechnung[]; gesamtbetrag: number }>)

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
          <h1 className="text-2xl font-semibold text-gray-900">Plakatierer Abrechnungen</h1>
          <p className="mt-2 text-sm text-gray-700">
            Monatliche Abrechnungen für Plakatierer basierend auf erledigten Zuweisungen.
          </p>
        </div>
        <div className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
          <button
            onClick={erstelleNeueAbrechnung}
            className="block rounded-md bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            Abrechnungen erstellen ({getMonatName(aktuellerMonat)} {aktuellesJahr})
          </button>
        </div>
      </div>

      {Object.keys(gruppiertNachMonat).length === 0 ? (
        <div className="mt-8 text-center py-12 bg-white rounded-lg shadow">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-semibold text-gray-900">Keine Abrechnungen</h3>
          <p className="mt-1 text-sm text-gray-500">
            Erstellen Sie Abrechnungen für {getMonatName(aktuellerMonat)} {aktuellesJahr}.
          </p>
          <div className="mt-6">
            <button
              onClick={erstelleNeueAbrechnung}
              className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              <svg className="-ml-0.5 mr-1.5 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
              </svg>
              Abrechnungen erstellen
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {Object.values(gruppiertNachMonat)
            .sort((a, b) => b.jahr - a.jahr || b.monat - a.monat)
            .map((gruppe) => (
              <div key={`${gruppe.monat}/${gruppe.jahr}`} className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-medium text-gray-900">
                      {getMonatName(gruppe.monat)} {gruppe.jahr}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {gruppe.abrechnungen.length} Abrechnung(en)
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Gesamtbetrag</div>
                    <div className="text-xl font-bold text-gray-900">
                      {gruppe.gesamtbetrag.toFixed(2)} €
                    </div>
                  </div>
                </div>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Plakatierer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Positionen
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Betrag
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Aktionen
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {gruppe.abrechnungen.map((abr) => (
                      <tr key={abr.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {abr.plakatierer.vorname} {abr.plakatierer.nachname}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {abr._count.positionen} Position(en)
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {abr.gesamtbetrag.toFixed(2)} €
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {getStatusBadge(abr.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Link
                            href={`/dashboard/abrechnungen/${abr.id}`}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
