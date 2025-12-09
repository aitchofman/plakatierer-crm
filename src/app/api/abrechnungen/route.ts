import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

export async function GET() {
  try {
    const abrechnungen = await prisma.plakatiererAbrechnung.findMany({
      orderBy: [
        { jahr: 'desc' },
        { monat: 'desc' }
      ],
      include: {
        plakatierer: true,
        _count: {
          select: { positionen: true }
        }
      }
    })
    return NextResponse.json(abrechnungen)
  } catch (error) {
    console.error('Fehler beim Laden der Abrechnungen:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden der Abrechnungen' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { monat, jahr } = body

    // Berechne den Zeitraum des Monats
    const vonDatum = new Date(jahr, monat - 1, 1)
    const bisDatum = new Date(jahr, monat, 0) // Letzter Tag des Monats

    // Hole alle Plakatierer mit ihren erledigten Zuweisungen für diesen Monat
    // Die noch nicht abgerechnet wurden (abrechnungPositionId ist null)
    const plakatiererMitZuweisungen = await prisma.plakatierer.findMany({
      where: {
        aktiv: true,
        zuweisungen: {
          some: {
            status: 'ERLEDIGT',
            abrechnungPositionId: null,
            wochenPlanung: {
              status: 'ABGESCHLOSSEN'
            }
          }
        }
      },
      include: {
        zuweisungen: {
          where: {
            status: 'ERLEDIGT',
            abrechnungPositionId: null,
            wochenPlanung: {
              status: 'ABGESCHLOSSEN'
            }
          },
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
    })

    if (plakatiererMitZuweisungen.length === 0) {
      return NextResponse.json(
        { error: 'Keine nicht-abgerechneten Zuweisungen gefunden' },
        { status: 400 }
      )
    }

    const erstellteAbrechnungen = []

    for (const plakatierer of plakatiererMitZuweisungen) {
      if (plakatierer.zuweisungen.length === 0) continue

      // Prüfen ob bereits eine Abrechnung für diesen Plakatierer in diesem Monat existiert
      const existing = await prisma.plakatiererAbrechnung.findFirst({
        where: {
          plakatiererId: plakatierer.id,
          monat,
          jahr
        }
      })

      if (existing) continue

      // Gruppiere nach Kalenderwoche für Positionen
      const wochenMap = new Map<number, { anzahl: number, beschreibung: string }>()
      
      for (const zuweisung of plakatierer.zuweisungen) {
        const kw = zuweisung.wochenPlanung.kalenderwoche
        const existing = wochenMap.get(kw) || { anzahl: 0, beschreibung: '' }
        existing.anzahl += zuweisung.anzahlPlakateIst
        if (!existing.beschreibung) {
          existing.beschreibung = `KW ${kw}: ${zuweisung.auftragPosition.auftrag.kunde.firmenname}`
        }
        wochenMap.set(kw, existing)
      }

      // Berechne den Gesamtbetrag
      const verguetung = Number(plakatierer.verguetungProPlakat)
      let gesamtPlakate = 0
      let gesamtBetrag = 0

      const positionen = Array.from(wochenMap.entries()).map(([kw, data]) => {
        const positionBetrag = data.anzahl * verguetung
        gesamtPlakate += data.anzahl
        gesamtBetrag += positionBetrag
        return {
          beschreibung: data.beschreibung,
          kalenderwoche: kw,
          anzahlPlakate: data.anzahl,
          verguetungProPlakat: verguetung,
          gesamtVerguetung: positionBetrag
        }
      })

      // Generiere Abrechnungsnummer
      const count = await prisma.plakatiererAbrechnung.count()
      const abrechnungNummer = `ABR-${jahr}-${String(monat).padStart(2, '0')}-${String(count + 1).padStart(4, '0')}`

      // Erstelle Abrechnung mit Positionen
      const abrechnung = await prisma.plakatiererAbrechnung.create({
        data: {
          abrechnungNummer,
          plakatiererId: plakatierer.id,
          jahr,
          monat,
          vonDatum,
          bisDatum,
          gesamtPlakate,
          gesamtBetrag,
          status: 'OFFEN',
          positionen: {
            create: positionen
          }
        },
        include: {
          plakatierer: true,
          positionen: true
        }
      })

      erstellteAbrechnungen.push(abrechnung)
    }

    if (erstellteAbrechnungen.length === 0) {
      return NextResponse.json(
        { error: 'Keine neuen Abrechnungen erstellt (alle bereits vorhanden oder keine Daten)' },
        { status: 400 }
      )
    }

    return NextResponse.json(erstellteAbrechnungen, { status: 201 })
  } catch (error) {
    console.error('Fehler beim Erstellen der Abrechnungen:', error)
    return NextResponse.json(
      { error: 'Fehler beim Erstellen der Abrechnungen' },
      { status: 500 }
    )
  }
}
