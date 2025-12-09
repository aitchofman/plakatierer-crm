'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function DeleteKundeButton({ kundeId, kundeName }: { kundeId: string; kundeName: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm(`Möchten Sie den Kunden "${kundeName}" wirklich löschen?`)) {
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/kunden/${kundeId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Fehler beim Löschen');
      }

      router.push('/dashboard/kunden');
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Fehler beim Löschen');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
      {isDeleting ? 'Wird gelöscht...' : 'Löschen'}
    </button>
  );
}
