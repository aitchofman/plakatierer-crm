import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// POST /api/angebote/[id]/auftrag - Auftrag aus Angebot erstellen
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  const { id } = await params;

  try {
    // Angebot laden
    const angebot = await db.angebot.findUnique({
      where: { id },
      include: {
        positionen: true,
      },
    });

    if (!angebot) {
      return NextResponse.json({ error: 'Angebot nicht gefunden' }, { status: 404 });
    }

    if (angebot.status !== 'ANGENOMMEN') {
      return NextResponse.json(
        { error: 'Nur angenommene Angebote können in Aufträge umgewandelt werden' },
        { status: 400 }
      );
    }

    if (angebot.auftragId) {
      return NextResponse.json(
        { error: 'Für dieses Angebot existiert bereits ein Auftrag' },
        { status: 400 }
      );
    }

    // Auftragsnummer generieren
    const lastAuftrag = await db.auftrag.findFirst({
      orderBy: { auftragNummer: 'desc' },
      select: { auftragNummer: true },
    });

    let nextNumber = 1;
    if (lastAuftrag?.auftragNummer) {
      const match = lastAuftrag.auftragNummer.match(/AU(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1]) + 1;
      }
    }
    const auftragNummer = `AU${nextNumber.toString().padStart(5, '0')}`;

    // Auftrag erstellen
    const auftrag = await db.auftrag.create({
      data: {
        auftragNummer,
        kundeId: angebot.kundeId,
        projektName: angebot.projektName,
        projektBeschreibung: angebot.projektBeschreibung,
        startDatum: angebot.startDatum,
        endeDatum: angebot.endeDatum,
        anzahlWochen: angebot.anzahlWochen,
        bruttoSumme: angebot.bruttoSumme,
        rabattProzent: angebot.rabattProzent,
        rabattBetrag: angebot.rabattBetrag,
        nettoSumme: angebot.nettoSumme,
        mwstSatz: angebot.mwstSatz,
        mwstBetrag: angebot.mwstBetrag,
        gesamtSumme: angebot.gesamtSumme,
        status: 'OFFEN',
        positionen: {
          create: angebot.positionen.map((pos) => ({
            regionId: pos.regionId,
            plakatFormatId: pos.plakatFormatId,
            anzahlPlakateSoll: pos.anzahlPlakate,
            preisProPlakat: pos.preisProPlakat,
            beschreibung: pos.beschreibung,
          })),
        },
      },
    });

    // Angebot mit Auftrag verknüpfen
    await db.angebot.update({
      where: { id },
      data: { auftragId: auftrag.id },
    });

    return NextResponse.json(auftrag, { status: 201 });
  } catch (error) {
    console.error('Fehler beim Erstellen des Auftrags:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
