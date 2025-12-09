'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Region {
  region: {
    id: string
    name: string
  }
}

interface Zuweisung {
  id: string
  anzahlPlakateSoll: number
  anzahlPlakateIst: number | null
  status: string
  wochenPlanung: {
    kalenderwoche: number
    jahr: number
  }
  auftragPosition: {
    auftrag: {
      auftragNummer: string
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

interface Plakatierer {
  id: string
  personalNummer: string
  vorname: string
  nachname: string
  email: string | null
  telefon: string | null
  strasse: string | null
  plz: string | null
  stadt: string | null
  verguetungProPlakat: number
  aktiv: boolean
  regionen: Region[]
  zuweisungen: Zuweisung[]
}

export default function PlakatiererDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [plakatierer, setPlakatierer] = useState<Plakatierer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPlakatierer()
  }, [resolvedParams.id])

  const fetchPlakatierer = async () => {
    try {
      const res = await fetch(`/api/plakatierer/${resolvedParams.id}`)
      if (res.ok) {
        const data = await res.json()
        setPlakatierer(data)
      }
    } catch (error) {
      console.error('Fehler:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Plakatierer wirklich löschen?')) return

    try {
      const res = await fetch(`/api/plakatierer/${resolvedParams.id}`, {
        method: 'DELETE'
      })
      if (res.ok) {
        router.push('/dashboard/plakatierer')
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const toggleAktiv = async () => {
    if (!plakatierer) return

    try {
      const res = await fetch(`/api/plakatierer/${resolvedParams.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aktiv: !plakatierer.aktiv })
      })
      if (res.ok) {
        fetchPlakatierer()
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      ZUGEWIESEN: 'bg-yellow-100 text-yellow-800',
      IN_ARBEIT: 'bg-blue-100 text-blue-800',
      ERLEDIGT: 'bg-green-100 text-green-800'
    }
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status] || 'bg-gray-100'}`}>
        {status}
      </span>
    )
  }

  // Berechne Gesamtanzahl Plakate
  const gesamtPlakate = plakatierer?.zuweisungen.reduce((sum, z) => sum + z.anzahlPlakateSoll, 0) || 0
  const erledigtePlakate = plakatierer?.zuweisungen
    .filter(z => z.status === 'ERLEDIGT')
    .reduce((sum, z) => sum + (z.anzahlPlakateIst || z.anzahlPlakateSoll), 0) || 0

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Laden...</div>
      </div>
    )
  }

  if (!plakatierer) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Plakatierer nicht gefunden</h3>
        <Link href="/dashboard/plakatierer" className="mt-4 text-indigo-600 hover:text-indigo-500">
          Zurück zur Übersicht
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <Link href="/dashboard/plakatierer" className="text-indigo-600 hover:text-indigo-500 text-sm">
          ← Zurück zur Übersicht
        </Link>
      </div>

      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {plakatierer.vorname} {plakatierer.nachname}
            </h1>
            <span className={`mt-2 inline-block px-3 py-1 text-sm font-medium rounded-full ${
              plakatierer.aktiv 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {plakatierer.aktiv ? 'Aktiv' : 'Inaktiv'}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={toggleAktiv}
              className={`px-4 py-2 text-sm font-medium rounded-md ${
                plakatierer.aktiv
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {plakatierer.aktiv ? 'Deaktivieren' : 'Aktivieren'}
            </button>
            <Link
              href={`/dashboard/plakatierer/${plakatierer.id}/bearbeiten`}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
            >
              Bearbeiten
            </Link>
            <button
              onClick={handleDelete}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
            >
              Löschen
            </button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <dt className="text-sm font-medium text-gray-500">Kontakt</dt>
            <dd className="mt-1 text-sm text-gray-900">
              <div>{plakatierer.email || '-'}</div>
              <div>{plakatierer.telefon || '-'}</div>
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Adresse</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {plakatierer.strasse && <div>{plakatierer.strasse}</div>}
              {(plakatierer.plz || plakatierer.stadt) && (
                <div>{plakatierer.plz} {plakatierer.stadt}</div>
              )}
              {!plakatierer.strasse && !plakatierer.plz && !plakatierer.stadt && '-'}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-gray-500">Vergütung</dt>
            <dd className="mt-1 text-sm text-gray-900">
              <div>Pro Plakat: {Number(plakatierer.verguetungProPlakat).toFixed(2)} €</div>
            </dd>
          </div>
        </dl>

        <div className="mt-6">
          <dt className="text-sm font-medium text-gray-500 mb-2">Regionen</dt>
          <dd className="flex flex-wrap gap-2">
            {plakatierer.regionen.length > 0 ? (
              plakatierer.regionen.map(r => (
                <span key={r.region.id} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                  {r.region.name}
                </span>
              ))
            ) : (
              <span className="text-gray-500 text-sm">Keine Regionen zugewiesen</span>
            )}
          </dd>
        </div>
      </div>

      {/* Statistiken */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-sm font-medium text-gray-500">Zuweisungen gesamt</div>
          <div className="text-3xl font-bold text-gray-900">{plakatierer.zuweisungen.length}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-sm font-medium text-gray-500">Plakate zugewiesen</div>
          <div className="text-3xl font-bold text-gray-900">{gesamtPlakate}</div>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <div className="text-sm font-medium text-gray-500">Plakate erledigt</div>
          <div className="text-3xl font-bold text-green-600">{erledigtePlakate}</div>
        </div>
      </div>

      {/* Zuweisungen */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">Zuweisungen</h2>
        </div>
        
        {plakatierer.zuweisungen.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            Keine Zuweisungen vorhanden.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">KW</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Auftrag</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Format / Region</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Anzahl</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {plakatierer.zuweisungen.map((z) => (
                <tr key={z.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    KW {z.wochenPlanung.kalenderwoche}/{z.wochenPlanung.jahr}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {z.auftragPosition.auftrag.auftragNummer} - {z.auftragPosition.auftrag.kunde.firmenname}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {z.auftragPosition.plakatFormat.bezeichnung} / {z.auftragPosition.region.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {z.anzahlPlakateSoll}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {getStatusBadge(z.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
