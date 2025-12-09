import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const formate = await db.plakatFormat.findMany({
      where: { aktiv: true },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(formate);
  } catch (error) {
    console.error('Fehler beim Laden der Plakat-Formate:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
