import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 })
  }

  const { id } = await params
  
  try {
    const body = await request.json()
    const { auftragPositionId, plakatiererId, anzahlPlakateSoll } = body

    // Validierung
    if (!auftragPositionId || !plakatiererId || !anzahlPlakateSoll) {
      return NextResponse.json(
        { error: 'Alle Felder sind erforderlich' },
        { status: 400 }
      )
    }

    // Prüfen ob Wochenplanung existiert und nicht abgeschlossen ist
    const planung = await prisma.wochenPlanung.findUnique({
      where: { id }
    })

    if (!planung) {
      return NextResponse.json(
        { error: 'Wochenplanung nicht gefunden' },
        { status: 404 }
      )
    }

    if (planung.status === 'ABGESCHLOSSEN' || planung.status === 'ABGERECHNET') {
      return NextResponse.json(
        { error: 'Wochenplanung ist bereits abgeschlossen/abgerechnet' },
        { status: 400 }
      )
    }

    // Prüfen ob Auftragsposition existiert
    const position = await prisma.auftragPosition.findUnique({
      where: { id: auftragPositionId }
    })

    if (!position) {
      return NextResponse.json(
        { error: 'Auftragsposition nicht gefunden' },
        { status: 404 }
      )
    }

    // Zuweisung erstellen
    const zuweisung = await prisma.wochenZuweisung.create({
      data: {
        wochenPlanungId: id,
        auftragPositionId,
        plakatiererId,
        anzahlPlakateSoll,
        status: 'ZUGEWIESEN'
      },
      include: {
        plakatierer: true,
        auftragPosition: {
          include: {
            auftrag: {
              include: { kunde: true }
            },
            plakatFormat: true,
            region: true
          }
        }
      }
    })

    return NextResponse.json(zuweisung, { status: 201 })
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Erstellen der Zuweisung' },
      { status: 500 }
    )
  }
}
