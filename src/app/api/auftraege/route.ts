import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'
import { auth } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: 'Nicht autorisiert' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const statusParam = searchParams.get('status')

    // Status kann kommasepariert sein (z.B. "OFFEN,IN_BEARBEITUNG")
    type AuftragStatus = 'OFFEN' | 'IN_BEARBEITUNG' | 'ABGESCHLOSSEN' | 'STORNIERT'
    
    let whereClause = undefined
    if (statusParam) {
      if (statusParam.includes(',')) {
        const statuses = statusParam.split(',') as AuftragStatus[]
        whereClause = { status: { in: statuses } }
      } else {
        whereClause = { status: statusParam as AuftragStatus }
      }
    }

    const auftraege = await prisma.auftrag.findMany({
      where: whereClause,
      include: {
        kunde: true,
        positionen: {
          include: {
            plakatFormat: true,
            region: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    return NextResponse.json(auftraege)
  } catch (error) {
    console.error('Fehler beim Laden der Aufträge:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden der Aufträge' },
      { status: 500 }
    )
  }
}
