import { PrismaClient } from '../src/generated/prisma';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seed...');

  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@plakatierer.de' },
    update: {},
    create: {
      email: 'admin@plakatierer.de',
      name: 'Administrator',
      passwordHash: adminPassword,
      rolle: 'ADMIN',
    },
  });
  console.log('Admin user created:', admin.email);

  const hamburg = await prisma.region.upsert({
    where: { name: 'Hamburg' },
    update: {},
    create: { name: 'Hamburg', kuerzel: 'HH', bundesland: 'Hamburg' },
  });
  const berlin = await prisma.region.upsert({
    where: { name: 'Berlin' },
    update: {},
    create: { name: 'Berlin', kuerzel: 'BE', bundesland: 'Berlin' },
  });
  const muenchen = await prisma.region.upsert({
    where: { name: 'Muenchen' },
    update: {},
    create: { name: 'Muenchen', kuerzel: 'M', bundesland: 'Bayern' },
  });
  console.log('Regions created');

  await prisma.plakatFormat.upsert({
    where: { name: 'A0' },
    update: {},
    create: { name: 'A0', breite: 841, hoehe: 1189, standardPreis: 5.50 },
  });
  await prisma.plakatFormat.upsert({
    where: { name: 'A1' },
    update: {},
    create: { name: 'A1', breite: 594, hoehe: 841, standardPreis: 3.50 },
  });
  await prisma.plakatFormat.upsert({
    where: { name: 'Grossflaeche' },
    update: {},
    create: { name: 'Grossflaeche', breite: 3560, hoehe: 2520, standardPreis: 45.00 },
  });
  console.log('Plakat formats created');

  const plakatierer1 = await prisma.plakatierer.upsert({
    where: { personalNummer: 'PL001' },
    update: {},
    create: {
      personalNummer: 'PL001',
      vorname: 'Max',
      nachname: 'Mustermann',
      email: 'max@plakatierer.de',
      telefon: '+49 170 1234567',
      stadt: 'Hamburg',
      verguetungProPlakat: 2.50,
    },
  });
  const plakatierer2 = await prisma.plakatierer.upsert({
    where: { personalNummer: 'PL002' },
    update: {},
    create: {
      personalNummer: 'PL002',
      vorname: 'Anna',
      nachname: 'Schmidt',
      email: 'anna@plakatierer.de',
      telefon: '+49 170 9876543',
      stadt: 'Berlin',
      verguetungProPlakat: 2.50,
    },
  });
  console.log('Plakatierer created');

  await prisma.plakatiererRegion.upsert({
    where: { plakatiererId_regionId: { plakatiererId: plakatierer1.id, regionId: hamburg.id } },
    update: {},
    create: { plakatiererId: plakatierer1.id, regionId: hamburg.id },
  });
  await prisma.plakatiererRegion.upsert({
    where: { plakatiererId_regionId: { plakatiererId: plakatierer2.id, regionId: berlin.id } },
    update: {},
    create: { plakatiererId: plakatierer2.id, regionId: berlin.id },
  });
  console.log('Plakatierer regions assigned');

  const kunde = await prisma.kunde.upsert({
    where: { kundennummer: 'K0001' },
    update: {},
    create: {
      kundennummer: 'K0001',
      firmenname: 'Universal Pictures Germany',
      ansprechpartner: 'Thomas Marketing',
      email: 'marketing@universal-demo.de',
      telefon: '+49 30 1234567',
      strasse: 'Filmstrasse 1',
      plz: '10115',
      stadt: 'Berlin',
      rabattProzent: 5,
      zahlungszielTage: 30,
    },
  });
  console.log('Demo customer created:', kunde.firmenname);

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
