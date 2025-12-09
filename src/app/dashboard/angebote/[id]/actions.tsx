'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface AngebotActionsProps {
  angebotId: string;
  status: string;
}

export function AngebotActions({ angebotId, status }: AngebotActionsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function updateStatus(newStatus: string) {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/angebote/${angebotId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Fehler beim Aktualisieren');
      }

      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Fehler');
    } finally {
      setIsLoading(false);
    }
  }

  async function createAuftrag() {
    if (!confirm('Möchten Sie aus diesem Angebot einen Auftrag erstellen?')) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/angebote/${angebotId}/auftrag`, {
        method: 'POST',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Fehler beim Erstellen');
      }

      const auftrag = await response.json();
      router.push(`/dashboard/auftraege/${auftrag.id}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Fehler');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex gap-3">
      {status === 'ENTWURF' && (
        <>
          <Link
            href={`/dashboard/angebote/${angebotId}/bearbeiten`}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Bearbeiten
          </Link>
          <button
            onClick={() => updateStatus('GESENDET')}
            disabled={isLoading}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Als gesendet markieren
          </button>
        </>
      )}

      {status === 'GESENDET' && (
        <>
          <button
            onClick={() => updateStatus('ABGELEHNT')}
            disabled={isLoading}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            Ablehnen
          </button>
          <button
            onClick={() => updateStatus('ANGENOMMEN')}
            disabled={isLoading}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            Angenommen
          </button>
        </>
      )}

      {status === 'ANGENOMMEN' && (
        <button
          onClick={createAuftrag}
          disabled={isLoading}
          className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
        >
          Auftrag erstellen
        </button>
      )}
    </div>
  );
}
