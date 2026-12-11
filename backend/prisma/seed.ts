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
  const daysFromNow = (days: number, hour = 19) => {
    const d = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  const events = [
    {
      eventCode: 'CONC-2027-01',
      name: 'Midnight Symphony Live',
      venue: 'Grand Opera Hall, Mumbai',
      category: EventCategory.CONCERT,
      dateTime: daysFromNow(5, 20),
      ticketPrice: 79.99,
      seatsAvailable: 120,
      totalSeats: 120,
      description: 'An unforgettable evening of classical and modern orchestral performances.',
      createdById: admin.id,
    },
    {
      eventCode: 'CONC-2027-02',
      name: 'Neon Pulse Electronic Fest',
      venue: 'Skyline Arena, Bengaluru',
      category: EventCategory.CONCERT,
      dateTime: daysFromNow(9, 21),
      ticketPrice: 95.0,
      seatsAvailable: 18,
      totalSeats: 200,
      description: 'Headlining DJs, laser visuals, and immersive spatial audio all night.',
      createdById: admin.id,
    },
    {
      eventCode: 'CONC-2027-03',
      name: 'Acoustic Sessions Under Stars',
      venue: 'Amphitheatre Gardens, Pune',
      category: EventCategory.CONCERT,
      dateTime: daysFromNow(16, 19),
      ticketPrice: 45.0,
      seatsAvailable: 90,
      totalSeats: 90,
      description: 'Intimate unplugged sets from indie folk and soul artists.',
      createdById: admin.id,
    },
    {
      eventCode: 'CONF-2027-01',
      name: 'Global AI & Systems Summit',
      venue: 'Metro Convention Center, Hyderabad',
      category: EventCategory.CONFERENCE,
      dateTime: daysFromNow(7, 9),
      ticketPrice: 149.5,
      seatsAvailable: 250,
      totalSeats: 250,
      description: 'Keynotes and hands-on workshops on distributed systems and AI engineering.',
      createdById: admin.id,
    },
    {
      eventCode: 'CONF-2027-02',
      name: 'Designers & Makers Conclave',
      venue: 'Studio 42 Hub, New Delhi',
      category: EventCategory.CONFERENCE,
      dateTime: daysFromNow(12, 10),
      ticketPrice: 89.0,
      seatsAvailable: 15,
      totalSeats: 120,
      description: 'Product design, typography, and interactive web craft talks.',
      createdById: admin.id,
    },
    {
      eventCode: 'CONF-2027-03',
      name: 'Cloud Native India 2027',
      venue: 'TechPark Auditorium, Chennai',
      category: EventCategory.CONFERENCE,
      dateTime: daysFromNow(22, 9),
      ticketPrice: 120.0,
      seatsAvailable: 180,
      totalSeats: 180,
      description: 'Kubernetes, observability, and platform engineering deep dives.',
      createdById: admin.id,
    },
    {
      eventCode: 'SPRT-2027-01',
      name: 'Premier City Derby Finals',
      venue: 'National Stadium, Mumbai',
      category: EventCategory.SPORTS,
      dateTime: daysFromNow(6, 19),
      ticketPrice: 55.0,
      seatsAvailable: 500,
      totalSeats: 500,
      description: 'Championship football showdown under the floodlights.',
      createdById: admin.id,
    },
    {
      eventCode: 'SPRT-2027-02',
      name: 'Pro Courtside Championship',
      venue: 'Indira Indoor Arena, Delhi',
      category: EventCategory.SPORTS,
      dateTime: daysFromNow(14, 18),
      ticketPrice: 65.0,
      seatsAvailable: 140,
      totalSeats: 140,
      description: 'High-stakes basketball finals with courtside fan zones.',
      createdById: admin.id,
    },
    {
      eventCode: 'SPRT-2027-03',
      name: 'Midnight 10K Neon Run',
      venue: 'Marine Drive Promenade, Mumbai',
      category: EventCategory.SPORTS,
      dateTime: daysFromNow(19, 22),
      ticketPrice: 35.0,
      seatsAvailable: 300,
      totalSeats: 300,
      description: 'Timed night marathon with live DJs along the waterfront.',
      createdById: admin.id,
    },
    {
      eventCode: 'THTR-2027-01',
      name: 'The Glass Horizon',
      venue: 'Royal Playhouse, Kolkata',
      category: EventCategory.THEATRE,
      dateTime: daysFromNow(8, 19),
      ticketPrice: 65.0,
      seatsAvailable: 80,
      totalSeats: 80,
      description: 'An acclaimed contemporary drama in three acts.',
      createdById: admin.id,
    },
    {
      eventCode: 'THTR-2027-02',
      name: 'Stand-Up Comedy All-Stars',
      venue: 'Canvas Laugh Club, Bengaluru',
      category: EventCategory.THEATRE,
      dateTime: daysFromNow(11, 20),
      ticketPrice: 39.0,
      seatsAvailable: 12,
      totalSeats: 100,
      description: '90 minutes of nonstop stand-up from top touring comedians.',
      createdById: admin.id,
    },
    {
      eventCode: 'THTR-2027-03',
      name: 'Shakespeare in the Courtyard',
      venue: 'Heritage Fort Theatre, Jaipur',
      category: EventCategory.THEATRE,
      dateTime: daysFromNow(25, 18),
      ticketPrice: 59.0,
      seatsAvailable: 110,
      totalSeats: 110,
      description: 'Open-air theatrical production under lantern light.',
      createdById: admin.id,
    },
  ];

  for (const ev of events) {
    await prisma.event.upsert({
      where: { eventCode: ev.eventCode },
      update: {
        name: ev.name,
        venue: ev.venue,
        description: ev.description,
        ticketPrice: ev.ticketPrice,
      },
      create: ev,
    });
  }

  console.log(`Seeded admin (${admin.email}) and ${events.length} events.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
