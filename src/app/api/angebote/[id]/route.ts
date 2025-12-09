import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

// GET /api/angebote/[id] - Einzelnes Angebot abrufen
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 })
    }

    const { id } = await params

    const angebot = await prisma.angebot.findUnique({
      where: { id },
      include: {
        kunde: true,
        ersteller: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        positionen: {
          include: {
            plakatFormat: true,
            region: true
          }
        },
        auftrag: true
      }
    })

    if (!angebot) {
      return NextResponse.json({ error: 'Angebot nicht gefunden' }, { status: 404 })
    }

    return NextResponse.json(angebot)
  } catch (error) {
    console.error('Fehler beim Laden des Angebots:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden des Angebots' },
      { status: 500 }
    )
  }
}

// PUT /api/angebote/[id] - Angebot aktualisieren
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    // Prüfe ob Angebot existiert und noch bearbeitbar ist
    const existing = await prisma.angebot.findUnique({
      where: { id },
      select: { status: true }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Angebot nicht gefunden' }, { status: 404 })
    }

    if (existing.status !== 'ENTWURF') {
      return NextResponse.json(
        { error: 'Nur Angebote im Status ENTWURF können bearbeitet werden' },
        { status: 400 }
      )
    }

    const {
      kundeId,
      gueltigBis,
      notizen,
      positionen
    } = body

    // Aktualisiere Angebot in Transaktion
    const angebot = await prisma.$transaction(async (tx) => {
      // Lösche alte Positionen
      await tx.angebotPosition.deleteMany({
        where: { angebotId: id }
      })

      // Berechne neue Gesamtsumme
      let gesamtSumme = 0
      if (positionen && positionen.length > 0) {
        for (const pos of positionen) {
          const format = await tx.plakatFormat.findUnique({
            where: { id: pos.plakatFormatId }
          })
          if (format) {
            const positionsPreis = Number(format.grundpreis) * pos.anzahl
            gesamtSumme += positionsPreis
          }
        }
      }

      // Aktualisiere Angebot
      return await tx.angebot.update({
        where: { id },
        data: {
          kundeId,
          gueltigBis: gueltigBis ? new Date(gueltigBis) : null,
          notizen,
          gesamtSumme,
          positionen: positionen ? {
            create: positionen.map((pos: { plakatFormatId: string; regionId: string; anzahl: number; einzelpreis?: number }) => ({
              plakatFormatId: pos.plakatFormatId,
              regionId: pos.regionId,
              anzahl: pos.anzahl,
              einzelpreis: pos.einzelpreis || 0,
              gesamtpreis: (pos.einzelpreis || 0) * pos.anzahl
            }))
          } : undefined
        },
        include: {
          kunde: true,
          positionen: {
            include: {
              plakatFormat: true,
              region: true
            }
          }
        }
      })
    })

    return NextResponse.json(angebot)
  } catch (error) {
    console.error('Fehler beim Aktualisieren des Angebots:', error)
    return NextResponse.json(
      { error: 'Fehler beim Aktualisieren des Angebots' },
      { status: 500 }
    )
  }
}

// DELETE /api/angebote/[id] - Angebot löschen
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 })
    }

    const { id } = await params

    // Prüfe ob Angebot existiert und löschbar ist
    const existing = await prisma.angebot.findUnique({
      where: { id },
      select: { status: true, auftrag: true }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Angebot nicht gefunden' }, { status: 404 })
    }

    if (existing.auftrag) {
      return NextResponse.json(
        { error: 'Angebot mit zugehörigem Auftrag kann nicht gelöscht werden' },
        { status: 400 }
      )
    }

    // Lösche Angebot (Positionen werden durch Cascade gelöscht)
    await prisma.angebot.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Fehler beim Löschen des Angebots:', error)
    return NextResponse.json(
      { error: 'Fehler beim Löschen des Angebots' },
      { status: 500 }
    )
  }
}
