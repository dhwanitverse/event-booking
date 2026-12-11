import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient, EventCategory, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminName = process.env.ADMIN_NAME || 'Admin';
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123';
  const bcryptCost = Number(process.env.BCRYPT_COST || 12);

  const passwordHash = await bcrypt.hash(adminPassword, bcryptCost);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
    },
  });

  const now = new Date();
  const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const sampleEvents = [
    {
      eventCode: 'CONC-2027-01',
      name: 'Sample: Midnight Symphony Live',
      venue: 'Grand Opera Hall',
      category: EventCategory.CONCERT,
      dateTime: daysFromNow(14),
      ticketPrice: '79.99',
      seatsAvailable: 120,
      totalSeats: 120,
      description: 'An evening of classical and modern orchestral performances.',
      createdById: admin.id,
    },
    {
      eventCode: 'CONF-2027-02',
      name: 'Sample: Global Tech Summit',
      venue: 'Metro Convention Center',
      category: EventCategory.CONFERENCE,
      dateTime: daysFromNow(21),
      ticketPrice: '149.50',
      seatsAvailable: 250,
      totalSeats: 250,
      description: 'Keynotes and workshops on distributed systems and AI.',
      createdById: admin.id,
    },
    {
      eventCode: 'SPRT-2027-03',
      name: 'Sample: City Derby Finals',
      venue: 'National Stadium',
      category: EventCategory.SPORTS,
      dateTime: daysFromNow(30),
      ticketPrice: '55.00',
      seatsAvailable: 500,
      totalSeats: 500,
      description: 'Championship match under the floodlights.',
      createdById: admin.id,
    },
    {
      eventCode: 'THTR-2027-04',
      name: 'Sample: The Glass Horizon',
      venue: 'Royal Playhouse',
      category: EventCategory.THEATRE,
      dateTime: daysFromNow(45),
      ticketPrice: '65.00',
      seatsAvailable: 80,
      totalSeats: 80,
      description: 'A contemporary drama in three acts.',
      createdById: admin.id,
    },
  ];

  for (const ev of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: ev.eventCode },
      update: {},
      create: ev,
    });
  }

  console.log(`Seeded admin (${admin.email}) and ${sampleEvents.length} sample events.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
