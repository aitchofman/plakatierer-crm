import { NextRequest, NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

export async function GET() {
  try {
    const plakatierer = await prisma.plakatierer.findMany({
      include: {
        regionen: {
          include: {
            region: true
          }
        }
      },
      orderBy: {
        nachname: 'asc'
      }
    })
    return NextResponse.json(plakatierer)
  } catch (error) {
    console.error('Fehler beim Laden der Plakatierer:', error)
    return NextResponse.json(
      { error: 'Fehler beim Laden der Plakatierer' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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
      regionIds 
    } = body

    if (!vorname || !nachname) {
      return NextResponse.json(
        { error: 'Vorname und Nachname sind erforderlich' },
        { status: 400 }
      )
    }

    // Generiere Personalnummer
    const count = await prisma.plakatierer.count()
    const personalNummer = `PL-${String(count + 1).padStart(4, '0')}`

    const plakatierer = await prisma.plakatierer.create({
      data: {
        personalNummer,
        vorname,
        nachname,
        email: email || null,
        telefon: telefon || null,
        strasse: strasse || null,
        plz: plz || null,
        stadt: stadt || null,
        iban: iban || null,
        bic: bic || null,
        bankName: bankName || null,
        steuerId: steuerId || null,
        verguetungProPlakat: verguetungProPlakat || 2.50,
        aktiv: true,
        regionen: {
          create: regionIds?.map((regionId: string) => ({
            regionId
          })) || []
        }
      },
      include: {
        regionen: {
          include: {
            region: true
          }
        }
      }
    })

    return NextResponse.json(plakatierer, { status: 201 })
  } catch (error) {
    console.error('Fehler beim Erstellen des Plakatierers:', error)
    return NextResponse.json(
      { error: 'Fehler beim Erstellen des Plakatierers' },
      { status: 500 }
    )
  }
}
