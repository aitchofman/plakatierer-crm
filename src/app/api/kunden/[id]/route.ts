import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

// GET /api/kunden/[id] - Einzelnen Kunden abrufen
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const kunde = await db.kunde.findUnique({
      where: { id },
    });

    if (!kunde) {
      return NextResponse.json({ error: 'Kunde nicht gefunden' }, { status: 404 });
    }

    return NextResponse.json(kunde);
  } catch (error) {
    console.error('Fehler beim Laden des Kunden:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}

// PUT /api/kunden/[id] - Kunden aktualisieren
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const data = await request.json();

    // Prüfen ob Kunde existiert
    const existingKunde = await db.kunde.findUnique({
      where: { id },
    });

    if (!existingKunde) {
      return NextResponse.json({ error: 'Kunde nicht gefunden' }, { status: 404 });
    }

    // Prüfen ob Email bereits von anderem Kunden verwendet wird
    if (data.email && data.email !== existingKunde.email) {
      const emailTaken = await db.kunde.findFirst({
        where: {
          email: data.email,
          id: { not: id },
        },
      });

      if (emailTaken) {
        return NextResponse.json(
          { error: 'Diese E-Mail wird bereits verwendet' },
          { status: 400 }
        );
      }
    }

    const kunde = await db.kunde.update({
      where: { id },
      data: {
        firmenname: data.firmenname,
        ansprechpartner: data.ansprechpartner,
        email: data.email,
        telefon: data.telefon,
        strasse: data.strasse,
        plz: data.plz,
        stadt: data.stadt,
        rabattProzent: data.rabattProzent,
        zahlungszielTage: data.zahlungszielTage,
        notizen: data.notizen,
        aktiv: data.aktiv,
      },
    });

    return NextResponse.json(kunde);
  } catch (error) {
    console.error('Fehler beim Aktualisieren des Kunden:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}

// DELETE /api/kunden/[id] - Kunden löschen
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 });
  }

  const { id } = await params;

  try {
    // Prüfen ob Kunde existiert
    const kunde = await db.kunde.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            auftraege: true,
            angebote: true,
            rechnungen: true,
          },
        },
      },
    });

    if (!kunde) {
      return NextResponse.json({ error: 'Kunde nicht gefunden' }, { status: 404 });
    }

    // Prüfen ob Kunde noch Aufträge oder Rechnungen hat
    if (kunde._count.auftraege > 0 || kunde._count.rechnungen > 0) {
      return NextResponse.json(
        { error: 'Kunde kann nicht gelöscht werden, da noch Aufträge oder Rechnungen existieren' },
        { status: 400 }
      );
    }

    // Angebote des Kunden löschen
    await db.angebot.deleteMany({
      where: { kundeId: id },
    });

    // Kunden löschen
    await db.kunde.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Fehler beim Löschen des Kunden:', error);
    return NextResponse.json({ error: 'Interner Serverfehler' }, { status: 500 });
  }
}
