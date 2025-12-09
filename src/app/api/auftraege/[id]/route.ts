import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

// GET /api/auftraege/[id] - Einzelnen Auftrag abrufen
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const auftrag = await prisma.auftrag.findUnique({
      where: { id },
      include: {
        kunde: true,
        angebot: {
          include: {
            positionen: {
              include: {
                plakatFormat: true,
                region: true
              }
            }
          }
        },
        positionen: {
          include: {
            plakatFormat: true,
            region: true,
            wochenZuweisungen: {
              include: {
                plakatierer: true,
                wochenPlanung: true
              }
            }
          }
        },
        wochenPlanung: {
          orderBy: [
            { jahr: 'asc' },
            { kalenderwoche: 'asc' }
          ],
          include: {
            zuweisungen: {
              include: {
                plakatierer: true,
                auftragPosition: {
                  include: {
                    region: true,
                    plakatFormat: true
                  }
                }
              }
            }
          }
        }
      }
    })

    if (!auftrag) {
      return NextResponse.json({ error: 'Auftrag nicht gefunden' }, { status: 404 })
    }

    return NextResponse.json(auftrag)
  } catch (error) {
    console.error('Fehler beim Laden des Auftrags:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden des Auftrags' },
      { status: 500 }
    )
  }
}

// PUT /api/auftraege/[id] - Auftrag aktualisieren
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await prisma.auftrag.findUnique({
      where: { id },
      select: { status: true }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Auftrag nicht gefunden' }, { status: 404 })
    }

    const { startDatum, endDatum, notizen } = body

    const auftrag = await prisma.auftrag.update({
      where: { id },
      data: {
        startDatum: startDatum ? new Date(startDatum) : undefined,
        endDatum: endDatum ? new Date(endDatum) : undefined,
        notizen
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

    return NextResponse.json(auftrag)
  } catch (error) {
    console.error('Fehler beim Aktualisieren des Auftrags:', error)
    return NextResponse.json(
      { error: 'Fehler beim Aktualisieren des Auftrags' },
      { status: 500 }
    )
  }
}

// DELETE /api/auftraege/[id] - Auftrag löschen
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await prisma.auftrag.findUnique({
      where: { id },
      select: { 
        status: true,
        wochenPlanung: {
          select: { id: true }
        }
      }
    })

    if (!existing) {
      return NextResponse.json({ error: 'Auftrag nicht gefunden' }, { status: 404 })
    }

    if (existing.status === 'ABGESCHLOSSEN' || existing.status === 'ABGERECHNET') {
      return NextResponse.json(
        { error: 'Abgeschlossene oder abgerechnete Aufträge können nicht gelöscht werden' },
        { status: 400 }
      )
    }

    if (existing.wochenPlanung.length > 0) {
      return NextResponse.json(
        { error: 'Aufträge mit Wochenplanungen können nicht gelöscht werden' },
        { status: 400 }
      )
    }

    await prisma.auftrag.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Fehler beim Löschen des Auftrags:', error)
    return NextResponse.json(
      { error: 'Fehler beim Löschen des Auftrags' },
      { status: 500 }
    )
  }
}
