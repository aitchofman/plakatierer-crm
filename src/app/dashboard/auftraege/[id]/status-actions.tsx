'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface AuftragStatusActionsProps {
  auftragId: string;
  status: string;
}

export function AuftragStatusActions({ auftragId, status }: AuftragStatusActionsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function updateStatus(newStatus: string) {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/auftraege/${auftragId}/status`, {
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

  if (status === 'STORNIERT' || status === 'ABGESCHLOSSEN') {
    return null;
  }

  return (
    <div className="flex gap-2">
      {status === 'OFFEN' && (
        <button
          onClick={() => updateStatus('IN_BEARBEITUNG')}
          disabled={isLoading}
          className="rounded-md bg-yellow-600 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-700 disabled:opacity-50"
        >
          Starten
        </button>
      )}
      {status === 'IN_BEARBEITUNG' && (
        <button
          onClick={() => updateStatus('ABGESCHLOSSEN')}
          disabled={isLoading}
          className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
        >
          Abschließen
        </button>
      )}
      <button
        onClick={() => {
          if (confirm('Möchten Sie diesen Auftrag wirklich stornieren?')) {
            updateStatus('STORNIERT');
          }
        }}
        disabled={isLoading}
        className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        Stornieren
      </button>
    </div>
  );
}
