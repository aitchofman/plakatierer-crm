import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  
  try {
    const abrechnung = await prisma.plakatiererAbrechnung.findUnique({
      where: { id },
      include: {
        plakatierer: true,
        positionen: {
          include: {
            wochenZuweisung: {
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
              }
            }
          }
        }
      }
    })

    if (!abrechnung) {
      return NextResponse.json(
        { error: 'Abrechnung nicht gefunden' },
        { status: 404 }
      )
    }

    return NextResponse.json(abrechnung)
  } catch (error) {
    console.error('Fehler:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden der Abrechnung' },
      { status: 500 }
    )
  }
}
