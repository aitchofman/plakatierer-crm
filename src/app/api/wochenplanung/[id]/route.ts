import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const planung = await prisma.wochenPlanung.findUnique({
      where: { id },
      include: {
        zuweisungen: {
          include: {
            plakatierer: true,
            auftragPosition: {
              include: {
                auftrag: {
                  include: {
                    kunde: true
                  }
                },
                plakatFormat: true,
                region: true
              }
            }
          }
        }
      }
    })

    if (!planung) {
      return NextResponse.json(
        { error: 'Wochenplanung nicht gefunden' },
        { status: 404 }
      )
    }

    return NextResponse.json(planung)
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden der Wochenplanung' },
      { status: 500 }
    )
  }
}
