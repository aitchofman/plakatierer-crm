import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// GET /api/angebote - Liste aller Angebote
export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const angebote = await db.angebot.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        kunde: { select: { firmenname: true } },
        positionen: true,
      },
    });
    return NextResponse.json(angebote);
  } catch (error) {
    console.error('Fehler beim Laden der Angebote:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}

// POST /api/angebote - Neues Angebot erstellen
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  try {
    const data = await request.json();

    // Angebotsnummer generieren
    const lastAngebot = await db.angebot.findFirst({
      orderBy: { angebotNummer: 'desc' },
      select: { angebotNummer: true },
    });

    let nextNumber = 1;
    if (lastAngebot?.angebotNummer) {
      const match = lastAngebot.angebotNummer.match(/A(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    const angebotNummer = `A${nextNumber.toString().padStart(5, '0')}`;

    // Kunde laden für Rabatt
    const kunde = await db.kunde.findUnique({
      where: { id: data.kundeId },
      select: { rabattProzent: true },
    });

    if (!kunde) {
      return NextResponse.json({ error: 'Kunde nicht gefunden' }, { status: 400 });
    }

    // Summen berechnen
    const bruttoSumme = data.positionen.reduce(
      (sum: number, pos: { anzahlPlakate: number; preisProPlakat: number }) =>
        sum + pos.anzahlPlakate * pos.preisProPlakat,
      0
    );
    const rabattProzent = Number(kunde.rabattProzent);
    const rabattBetrag = bruttoSumme * (rabattProzent / 100);
    const nettoSumme = bruttoSumme - rabattBetrag;
    const mwstBetrag = nettoSumme * 0.19;
    const gesamtSumme = nettoSumme + mwstBetrag;

    // Gültigkeitsdatum (30 Tage)
    const gueltigBis = new Date();
    gueltigBis.setDate(gueltigBis.getDate() + 30);

    const angebot = await db.angebot.create({
      data: {
        angebotNummer,
        kundeId: data.kundeId,
        projektName: data.projektName,
        projektBeschreibung: data.projektBeschreibung,
        startDatum: new Date(data.startDatum),
        endeDatum: new Date(data.endeDatum),
        anzahlWochen: data.anzahlWochen,
        bruttoSumme,
        rabattProzent,
        rabattBetrag,
        nettoSumme,
        mwstBetrag,
        gesamtSumme,
        gueltigBis,
        status: 'ENTWURF',
        positionen: {
          create: data.positionen.map((pos: {
            regionId: string;
            plakatFormatId: string;
            anzahlPlakate: number;
            preisProPlakat: number;
            gesamtPreis: number;
            beschreibung?: string;
          }) => ({
            regionId: pos.regionId,
            plakatFormatId: pos.plakatFormatId,
            anzahlPlakate: pos.anzahlPlakate,
            preisProPlakat: pos.preisProPlakat,
            gesamtPreis: pos.gesamtPreis,
            beschreibung: pos.beschreibung || null,
          })),
        },
      },
      include: {
        positionen: true,
      },
    });

    return NextResponse.json(angebot, { status: 201 });
  } catch (error) {
    console.error('Fehler beim Erstellen des Angebots:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
