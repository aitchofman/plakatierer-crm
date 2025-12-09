import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const plakatierer = await prisma.plakatierer.findUnique({
      where: { id },
      include: {
        regionen: {
          include: {
            region: true
          }
        },
        zuweisungen: {
          include: {
            wochenPlanung: true,
            auftragPosition: {
              include: {
                auftrag: {
                  include: { kunde: true }
                },
                plakatFormat: true,
                region: true
              }
            }
          },
          orderBy: {
            wochenPlanung: {
              kalenderwoche: 'desc'
            }
          },
          take: 20
        }
      }
    })

    if (!plakatierer) {
      return NextResponse.json(
        { error: 'Plakatierer nicht gefunden' },
        { status: 404 }
      )
    }

    return NextResponse.json(plakatierer)
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden des Plakatierers' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const body = await request.json()
    const { 
      vorname, 
      nachname, 
      email, 
      telefon, 
      strasse, 
      plz, 
      stadt, 
      iban,
      bic,
      bankName,
      steuerId,
      verguetungProPlakat, 
      aktiv, 
      regionIds 
    } = body

    // Wenn nur aktiv-Status geändert wird
    if (typeof aktiv === 'boolean' && Object.keys(body).length === 1) {
      const plakatierer = await prisma.plakatierer.update({
        where: { id },
        data: { aktiv }
      })
      return NextResponse.json(plakatierer)
    }

    // Vollständige Aktualisierung
    const updateData: Record<string, unknown> = {}
    if (vorname !== undefined) updateData.vorname = vorname
    if (nachname !== undefined) updateData.nachname = nachname
    if (email !== undefined) updateData.email = email || null
    if (telefon !== undefined) updateData.telefon = telefon || null
    if (strasse !== undefined) updateData.strasse = strasse || null
    if (plz !== undefined) updateData.plz = plz || null
    if (stadt !== undefined) updateData.stadt = stadt || null
    if (iban !== undefined) updateData.iban = iban || null
    if (bic !== undefined) updateData.bic = bic || null
    if (bankName !== undefined) updateData.bankName = bankName || null
    if (steuerId !== undefined) updateData.steuerId = steuerId || null
    if (verguetungProPlakat !== undefined) updateData.verguetungProPlakat = verguetungProPlakat
    if (aktiv !== undefined) updateData.aktiv = aktiv

    // Wenn Regionen aktualisiert werden sollen
    if (regionIds !== undefined) {
      // Lösche alte Zuweisungen
      await prisma.plakatiererRegion.deleteMany({
        where: { plakatiererId: id }
      })
      
      // Erstelle neue Zuweisungen
      if (regionIds.length > 0) {
        await prisma.plakatiererRegion.createMany({
          data: regionIds.map((regionId: string) => ({
            plakatiererId: id,
            regionId
          }))
        })
      }
    }

    const plakatierer = await prisma.plakatierer.update({
      where: { id },
      data: updateData,
      include: {
        regionen: {
          include: { region: true }
        }
      }
    })

    return NextResponse.json(plakatierer)
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Aktualisieren des Plakatierers' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    // Prüfen ob Zuweisungen existieren
    const zuweisungen = await prisma.wochenZuweisung.count({
      where: { plakatiererId: id }
    })

    if (zuweisungen > 0) {
      return NextResponse.json(
        { error: 'Plakatierer kann nicht gelöscht werden, da Zuweisungen existieren. Bitte deaktivieren Sie den Plakatierer stattdessen.' },
        { status: 400 }
      )
    }

    // Lösche Regionen-Zuweisungen
    await prisma.plakatiererRegion.deleteMany({
      where: { plakatiererId: id }
    })

    // Lösche Plakatierer
    await prisma.plakatierer.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Löschen des Plakatierers' },
      { status: 500 }
    )
  }
}
