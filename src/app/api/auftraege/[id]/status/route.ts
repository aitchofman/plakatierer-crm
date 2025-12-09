import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { status } = await request.json();

    const validStatuses = ['OFFEN', 'IN_BEARBEITUNG', 'ABGESCHLOSSEN', 'STORNIERT'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Ungültiger Status' }, { status: 400 });
    }

    const auftrag = await db.auftrag.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(auftrag);
  } catch (error) {
    console.error('Fehler beim Aktualisieren des Status:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
