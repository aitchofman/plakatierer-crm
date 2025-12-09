import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// GET /api/kunden - Liste aller Kunden
export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const kunden = await db.kunde.findMany({
      orderBy: { firmenname: 'asc' },
    });
    return NextResponse.json(kunden);
  } catch (error) {
    console.error('Fehler beim Laden der Kunden:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}

// POST /api/kunden - Neuen Kunden erstellen
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const data = await request.json();

    // Kundennummer generieren
    const lastKunde = await db.kunde.findFirst({
      orderBy: { kundennummer: 'desc' },
      select: { kundennummer: true },
    });

    let nextNumber = 1;
    if (lastKunde?.kundennummer) {
      const match = lastKunde.kundennummer.match(/K(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    const kundennummer = `K${nextNumber.toString().padStart(4, '0')}`;

    // Prüfen ob Email bereits existiert
    const existingKunde = await db.kunde.findUnique({
      where: { email: data.email },
    });

    if (existingKunde) {
      return NextResponse.json(
        { error: 'Ein Kunde mit dieser E-Mail existiert bereits' },
        { status: 400 }
      );
    }

    const kunde = await db.kunde.create({
      data: {
        kundennummer,
        firmenname: data.firmenname,
        ansprechpartner: data.ansprechpartner,
        email: data.email,
        telefon: data.telefon,
        strasse: data.strasse,
        plz: data.plz,
        stadt: data.stadt,
        rabattProzent: data.rabattProzent || 0,
        zahlungszielTage: data.zahlungszielTage || 30,
        notizen: data.notizen,
      },
    });

    return NextResponse.json(kunde, { status: 201 });
  } catch (error) {
    console.error('Fehler beim Erstellen des Kunden:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
