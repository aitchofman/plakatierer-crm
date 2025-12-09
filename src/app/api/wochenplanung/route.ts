import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

// Hilfsfunktion: Berechne das Startdatum einer Kalenderwoche (ISO 8601)
function getWeekStartDate(year: number, week: number): Date {
  const jan4 = new Date(year, 0, 4)
  const dayOfWeek = jan4.getDay() || 7
  const firstMonday = new Date(jan4)
  firstMonday.setDate(jan4.getDate() - dayOfWeek + 1)
  const weekStart = new Date(firstMonday)
  weekStart.setDate(firstMonday.getDate() + (week - 1) * 7)
  return weekStart
}

// Hilfsfunktion: Berechne das Enddatum einer Kalenderwoche (Sonntag)
function getWeekEndDate(year: number, week: number): Date {
  const start = getWeekStartDate(year, week)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return end
}

export async function GET() {
  try {
    const planungen = await prisma.wochenPlanung.findMany({
      orderBy: [
        { jahr: 'desc' },
        { kalenderwoche: 'desc' }
      ],
      include: {
        auftrag: {
          include: {
            kunde: {
              select: {
                firmenname: true
              }
            }
          }
        },
        _count: {
          select: { zuweisungen: true }
        }
      }
    })
    return NextResponse.json(planungen)
  } catch (error) {
    console.error('Fehler beim Laden der Wochenplanungen:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden der Wochenplanungen' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { auftragId, kalenderwoche, jahr } = body

    if (!auftragId) {
      return NextResponse.json(
        { error: 'Auftrag muss ausgewählt werden' },
        { status: 400 }
      )
    }

    // Prüfen ob Auftrag existiert
    const auftrag = await prisma.auftrag.findUnique({
      where: { id: auftragId }
    })

    if (!auftrag) {
      return NextResponse.json(
        { error: 'Auftrag nicht gefunden' },
        { status: 404 }
      )
    }

    // Prüfen ob bereits eine Planung für diese Woche und Auftrag existiert
    const existing = await prisma.wochenPlanung.findFirst({
      where: {
        auftragId,
        kalenderwoche,
        jahr
      }
    })

    if (existing) {
      return NextResponse.json(
        { error: `Es existiert bereits eine Planung für KW ${kalenderwoche}/${jahr} für diesen Auftrag` },
        { status: 400 }
      )
    }

    // Wochenstart und -ende berechnen
    const wochenStart = getWeekStartDate(jahr, kalenderwoche)
    const wochenEnde = getWeekEndDate(jahr, kalenderwoche)

    const planung = await prisma.wochenPlanung.create({
      data: {
        auftragId,
        kalenderwoche,
        jahr,
        wochenStart,
        wochenEnde,
        status: 'GEPLANT'
      },
      include: {
        auftrag: {
          include: {
            kunde: {
              select: {
                firmenname: true
              }
            }
          }
        },
        _count: {
          select: { zuweisungen: true }
        }
      }
    })

    return NextResponse.json(planung, { status: 201 })
  } catch (error) {
    console.error('Fehler beim Erstellen der Wochenplanung:', error)
    return NextResponse.json(
      { error: 'Fehler beim Erstellen der Wochenplanung' },
      { status: 500 }
    )
  }
}
