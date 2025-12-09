import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const regionen = await db.region.findMany({
      where: { aktiv: true },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(regionen);
  } catch (error) {
    console.error('Fehler beim Laden der Regionen:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
