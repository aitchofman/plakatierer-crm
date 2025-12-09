'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'

interface Position {
  id: string
  anzahlPlakate: number
  preisProPlakat: number
  betrag: number
  wochenZuweisung: {
    wochenPlanung: {
      kalenderwoche: number
      jahr: number
    }
    auftragPosition: {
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
}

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
    email: string | null
    preisProPlakat: number
  }
  positionen: Position[]
}

export default function AbrechnungDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const [abrechnung, setAbrechnung] = useState<Abrechnung | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAbrechnung()
  }, [resolvedParams.id])

  const fetchAbrechnung = async () => {
    try {
      const res = await fetch(`/api/abrechnungen/${resolvedParams.id}`)
      if (res.ok) {
        const data = await res.json()
        setAbrechnung(data)
      }
    } catch (error) {
      console.error('Fehler:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusAendern = async (neuerStatus: string) => {
    try {
      const res = await fetch(`/api/abrechnungen/${resolvedParams.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: neuerStatus })
      })
      if (res.ok) {
        fetchAbrechnung()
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
      <span className={`px-3 py-1 text-sm font-medium rounded-full ${styles[status] || 'bg-gray-100'}`}>
        {labels[status] || status}
      </span>
    )
  }

  const getMonatName = (monat: number) => {
    const monate = ['', 'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember']
    return monate[monat]
  }

  const gesamtPlakate = abrechnung?.positionen.reduce((sum, p) => sum + p.anzahlPlakate, 0) || 0

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Laden...</div>
      </div>
    )
  }

  if (!abrechnung) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Abrechnung nicht gefunden</h3>
        <Link href="/dashboard/abrechnungen" className="mt-4 text-indigo-600 hover:text-indigo-500">
          Zurück zur Übersicht
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/dashboard/abrechnungen" className="text-indigo-600 hover:text-indigo-500 text-sm">
          ← Zurück zur Übersicht
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Abrechnung {getMonatName(abrechnung.monat)} {abrechnung.jahr}
            </h1>
            <p className="mt-1 text-lg text-gray-600">
              {abrechnung.plakatierer.vorname} {abrechnung.plakatierer.nachname}
            </p>
            <div className="mt-2">
              {getStatusBadge(abrechnung.status)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-gray-900">
              {abrechnung.gesamtbetrag.toFixed(2)} €
            </div>
            <div className="text-sm text-gray-500">
              {gesamtPlakate} Plakate × {abrechnung.plakatierer.preisProPlakat.toFixed(2)} €
            </div>
            <div className="mt-4 flex gap-2 justify-end">
              {abrechnung.status === 'ENTWURF' && (
                <button
                  onClick={() => handleStatusAendern('FREIGEGEBEN')}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700"
                >
                  Freigeben
                </button>
              )}
              {abrechnung.status === 'FREIGEGEBEN' && (
                <button
                  onClick={() => handleStatusAendern('BEZAHLT')}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Als bezahlt markieren
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Zusammenfassung */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm font-medium text-gray-500">Positionen</div>
          <div className="text-2xl font-bold text-gray-900">{abrechnung.positionen.length}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm font-medium text-gray-500">Plakate gesamt</div>
          <div className="text-2xl font-bold text-gray-900">{gesamtPlakate}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm font-medium text-gray-500">Preis pro Plakat</div>
          <div className="text-2xl font-bold text-gray-900">{abrechnung.plakatierer.preisProPlakat.toFixed(2)} €</div>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <div className="text-sm font-medium text-gray-500">Erstellt am</div>
          <div className="text-2xl font-bold text-gray-900">
            {new Date(abrechnung.erstelltAm).toLocaleDateString('de-DE')}
          </div>
        </div>
      </div>

      {/* Positionen */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Positionen</h2>
        </div>
        
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">KW</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Auftrag</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Format / Region</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Plakate</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Preis/Stk.</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Betrag</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {abrechnung.positionen.map((pos) => (
              <tr key={pos.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  KW {pos.wochenZuweisung.wochenPlanung.kalenderwoche}/{pos.wochenZuweisung.wochenPlanung.jahr}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {pos.wochenZuweisung.auftragPosition.auftrag.auftragsnummer} - {pos.wochenZuweisung.auftragPosition.auftrag.kunde.firmenname}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {pos.wochenZuweisung.auftragPosition.plakatFormat.bezeichnung} / {pos.wochenZuweisung.auftragPosition.region.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                  {pos.anzahlPlakate}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                  {pos.preisProPlakat.toFixed(2)} €
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                  {pos.betrag.toFixed(2)} €
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50">
            <tr>
              <td colSpan={3} className="px-6 py-4 text-sm font-medium text-gray-900">
                Gesamt
              </td>
              <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                {gesamtPlakate}
              </td>
              <td className="px-6 py-4 text-sm text-gray-500 text-right">
                
              </td>
              <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                {abrechnung.gesamtbetrag.toFixed(2)} €
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
