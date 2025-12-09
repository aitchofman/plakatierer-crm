'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Region {
  id: string
  name: string
}

interface PlakatiererRegion {
  region: Region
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
  regionen: PlakatiererRegion[]
}

export default function PlakatiererBearbeitenPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [regionen, setRegionen] = useState<Region[]>([])
  
  const [formData, setFormData] = useState({
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    strasse: '',
    plz: '',
    stadt: '',
    verguetungProPlakat: '',
    aktiv: true,
    regionIds: [] as string[]
  })

  useEffect(() => {
    Promise.all([
      fetchPlakatierer(),
      fetchRegionen()
    ]).finally(() => setLoading(false))
  }, [resolvedParams.id])

  const fetchPlakatierer = async () => {
    try {
      const res = await fetch(`/api/plakatierer/${resolvedParams.id}`)
      if (res.ok) {
        const data: Plakatierer = await res.json()
        setFormData({
          vorname: data.vorname,
          nachname: data.nachname,
          email: data.email || '',
          telefon: data.telefon || '',
          strasse: data.strasse || '',
          plz: data.plz || '',
          stadt: data.stadt || '',
          verguetungProPlakat: String(data.verguetungProPlakat),
          aktiv: data.aktiv,
          regionIds: data.regionen.map(r => r.region.id)
        })
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const fetchRegionen = async () => {
    try {
      const res = await fetch('/api/regionen')
      if (res.ok) {
        const data = await res.json()
        setRegionen(data)
      }
    } catch (error) {
      console.error('Fehler:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      const res = await fetch(`/api/plakatierer/${resolvedParams.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vorname: formData.vorname,
          nachname: formData.nachname,
          email: formData.email || null,
          telefon: formData.telefon || null,
          strasse: formData.strasse || null,
          plz: formData.plz || null,
          stadt: formData.stadt || null,
          verguetungProPlakat: parseFloat(formData.verguetungProPlakat),
          aktiv: formData.aktiv,
          regionIds: formData.regionIds
        })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Fehler beim Speichern')
      }

      router.push(`/dashboard/plakatierer/${resolvedParams.id}`)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Fehler beim Speichern')
    } finally {
      setSaving(false)
    }
  }

  const handleRegionToggle = (regionId: string) => {
    setFormData(prev => ({
      ...prev,
      regionIds: prev.regionIds.includes(regionId)
        ? prev.regionIds.filter(id => id !== regionId)
        : [...prev.regionIds, regionId]
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Laden...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href={`/dashboard/plakatierer/${resolvedParams.id}`} className="text-indigo-600 hover:text-indigo-500 text-sm">
          ← Zurück zum Plakatierer
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Plakatierer bearbeiten</h1>

      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vorname *
            </label>
            <input
              type="text"
              required
              value={formData.vorname}
              onChange={e => setFormData({ ...formData, vorname: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nachname *
            </label>
            <input
              type="text"
              required
              value={formData.nachname}
              onChange={e => setFormData({ ...formData, nachname: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-Mail
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Telefon
            </label>
            <input
              type="tel"
              value={formData.telefon}
              onChange={e => setFormData({ ...formData, telefon: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Straße
            </label>
            <input
              type="text"
              value={formData.strasse}
              onChange={e => setFormData({ ...formData, strasse: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              PLZ
            </label>
            <input
              type="text"
              value={formData.plz}
              onChange={e => setFormData({ ...formData, plz: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Stadt
            </label>
            <input
              type="text"
              value={formData.stadt}
              onChange={e => setFormData({ ...formData, stadt: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vergütung pro Plakat (€) *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={formData.verguetungProPlakat}
              onChange={e => setFormData({ ...formData, verguetungProPlakat: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="aktiv"
              checked={formData.aktiv}
              onChange={e => setFormData({ ...formData, aktiv: e.target.checked })}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="aktiv" className="ml-2 block text-sm text-gray-900">
              Aktiv
            </label>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Regionen
          </label>
          <div className="border border-gray-300 rounded-md p-4 max-h-48 overflow-y-auto">
            {regionen.length === 0 ? (
              <p className="text-gray-500 text-sm">Keine Regionen verfügbar</p>
            ) : (
              <div className="space-y-2">
                {regionen.map(region => (
                  <label key={region.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.regionIds.includes(region.id)}
                      onChange={() => handleRegionToggle(region.id)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-900">{region.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Link
            href={`/dashboard/plakatierer/${resolvedParams.id}`}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Abbrechen
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Speichert...' : 'Speichern'}
          </button>
        </div>
      </form>
    </div>
  )
}
