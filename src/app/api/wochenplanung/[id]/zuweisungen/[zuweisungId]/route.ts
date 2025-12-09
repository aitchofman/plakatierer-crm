import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; zuweisungId: string }> }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 })
  }

  const { id, zuweisungId } = await params
  
  try {
    // Prüfen ob Wochenplanung nicht abgeschlossen ist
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

    await prisma.wochenZuweisung.delete({
      where: { id: zuweisungId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Löschen der Zuweisung' },
      { status: 500 }
    )
  }
}
