import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const body = await request.json()
    const { status } = body

    const validStatuses = ['ENTWURF', 'AKTIV', 'ABGESCHLOSSEN']
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Ungültiger Status' },
        { status: 400 }
      )
    }

    const planung = await prisma.wochenPlanung.update({
      where: { id },
      data: { status }
    })

    return NextResponse.json(planung)
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Ändern des Status' },
      { status: 500 }
    )
  }
}
