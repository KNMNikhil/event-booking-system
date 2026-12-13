import type { EventCategory, UserRole } from '@ebs/shared';
import { createPasswordHasher } from '../modules/auth/password';
import type { Clock } from '../shared/clock';
import { toPaise } from '../shared/money';
import type { Database } from './client';
import { events, users } from './schema';

export interface SeedAccounts {
  admin: { email: string; password: string };
  user: { email: string; password: string };
  demoAdmin?: { email: string; password: string };
}

/** [code, name, category, venue, days from now, hour (UTC), price in rupees, seats, description] */
type SeedEvent = [string, string, EventCategory, string, number, number, number, number, string];

// Every title and venue here is invented for the demo.
const SEED_EVENTS: SeedEvent[] = [
  [
    'THE-101',
    'The Lantern Keeper',
    'theatre',
    'Marigold Playhouse, Hyderabad',
    3,
    13,
    450,
    80,
    'A lighthouse keeper receives letters from a ship that sank forty years ago.',
  ],
  [
    'THE-102',
    'Monsoon in the Courtyard',
    'theatre',
    'Indigo Black Box, Chennai',
    5,
    14,
    350,
    60,
    'Three generations share one house and a single, very long evening of rain.',
  ],
  [
    'THE-103',
    'A Quiet Verdict',
    'theatre',
    'Marigold Playhouse, Hyderabad',
    9,
    13,
    600,
    4,
    'A courtroom drama in which the juror, not the accused, is slowly put on trial.',
  ],
  [
    'THE-104',
    'The Paper Emperor',
    'theatre',
    'Sable Arts Centre, Bengaluru',
    14,
    12,
    750,
    140,
    'A clerk forges one decree and accidentally runs an empire.',
  ],
  [
    'THE-105',
    'Two Chairs, One Window',
    'theatre',
    'Indigo Black Box, Chennai',
    21,
    14,
    300,
    0,
    'A two-hander about old friends who disagree on how they met.',
  ],
  [
    'THE-106',
    'Salt and Starlight',
    'theatre',
    'Sable Arts Centre, Bengaluru',
    30,
    13,
    900,
    200,
    'A dance-theatre piece following a salt trader along a vanished coastline.',
  ],
  [
    'CON-201',
    'Ragas After Dark',
    'concert',
    'Amber Amphitheatre, Pune',
    7,
    14,
    1200,
    350,
    'An unhurried evening of late-night ragas with sitar, tabla and voice.',
  ],
  [
    'CON-202',
    'Low Tide Sessions',
    'concert',
    'The Cedar Room, Mumbai',
    18,
    15,
    1500,
    120,
    'Acoustic sets from four independent songwriters.',
  ],
  [
    'CNF-301',
    'Product Craft Summit',
    'conference',
    'Northlight Convention Hall, Hyderabad',
    25,
    4,
    2500,
    500,
    'A day of talks on building software people keep using.',
  ],
  [
    'SPT-401',
    'City Badminton Finals',
    'sports',
    'Riverside Indoor Stadium, Chennai',
    11,
    10,
    250,
    900,
    'Singles and doubles finals of the city league.',
  ],
  [
    'SPT-402',
    'Twilight 10K Run',
    'sports',
    'Lakefront Promenade, Hyderabad',
    16,
    12,
    800,
    1000,
    'A closed-road evening run around the lake.',
  ],
  [
    'COM-501',
    'Small Talk, Big Feelings',
    'comedy',
    'The Cedar Room, Mumbai',
    4,
    15,
    499,
    90,
    'Stand-up about group chats, landlords and saying "no worries" while worrying.',
  ],
  [
    'MOV-601',
    'The Last Reel',
    'movies',
    'Lumen Cinema, Chennai',
    6,
    13,
    280,
    120,
    'A projectionist screens the final print of a film nobody remembers making.',
  ],
  [
    'MOV-602',
    'Neon Harbour',
    'movies',
    'Lumen Cinema, Mumbai',
    8,
    15,
    320,
    160,
    'A night-shift ferry pilot takes on one passenger too many.',
  ],
  [
    'MOV-603',
    'Paper Kites, Open Air',
    'movies',
    'The Orchard Lawns, Bengaluru',
    12,
    13,
    400,
    220,
    'A family drama screened under the stars, with blankets provided.',
  ],
  [
    'MOV-604',
    'Matinee Classics Marathon',
    'movies',
    'Regal Arcade Cinema, Hyderabad',
    19,
    5,
    500,
    90,
    'Three restored black-and-white favourites, back to back.',
  ],
  [
    'DIN-701',
    'The Long Table Supper Club',
    'dining',
    'Saffron Courtyard, Hyderabad',
    10,
    14,
    1800,
    40,
    'Six courses served family style at one very long table.',
  ],
  [
    'DIN-702',
    "Coastal Chef's Table",
    'dining',
    'Harbour Kitchen, Chennai',
    15,
    14,
    2400,
    18,
    'A tasting menu built around the morning catch.',
  ],
  [
    'DIN-703',
    'Night Market Food Festival',
    'dining',
    'Riverfront Grounds, Pune',
    23,
    12,
    350,
    800,
    'Forty street-food stalls, live cooking and music until late.',
  ],
  [
    'THE-099',
    'Opening Night (Archive)',
    'theatre',
    'Marigold Playhouse, Hyderabad',
    -6,
    13,
    400,
    35,
    "Last week's opening night, kept to show how finished events behave.",
  ],
];

/** Black-and-white friendly stock photography from Unsplash, one picture per demo event. */
const PHOTOS: Record<string, string> = {
  'THE-101': '1503095396549-807759245b35',
  'THE-102': '1558970439-add78fc68990',
  'THE-103': '1762786113000-fa587fd3d69c',
  'THE-104': '1514306191717-452ec28c7814',
  'THE-105': '1788018436092-ac60bbc102a5',
  'THE-106': '1579539760267-b2e78d9d735e',
  'THE-099': '1759851358346-23ae8c50d31c',
  'CON-201': '1759502418465-62fb7c781e73',
  'CON-202': '1493225457124-a3eb161ffa5f',
  'CNF-301': '1540575467063-178a50c2df87',
  'SPT-401': '1626224583764-f87db24ac4ea',
  'SPT-402': '1777788613992-5f2655a97e72',
  'COM-501': '1580188928585-0ef5c1a5c4dd',
  'MOV-601': '1478720568477-152d9b164e26',
  'MOV-602': '1771574203200-0ec88f162fe0',
  'MOV-603': '1773142349642-25a4564d33f7',
  'MOV-604': '1489599849927-2ee91cede3ba',
  'DIN-701': '1740990619829-d449616c97c0',
  'DIN-702': '1517870662726-c1d98ee36250',
  'DIN-703': '1765634898818-93107993be03',
};

/** Adds the demo accounts and events. Safe to run repeatedly. */
export async function seedDatabase(
  db: Database,
  accounts: SeedAccounts,
  clock: Clock,
  bcryptCost: number,
): Promise<void> {
  const passwords = createPasswordHasher(bcryptCost);
  const account = async (name: string, role: UserRole, login: SeedAccounts['admin']) => {
    const passwordHash = await passwords.hash(login.password);
    await db
      .insert(users)
      .values({ name, email: login.email.toLowerCase(), passwordHash, role })
      .onConflictDoUpdate({ target: users.email, set: { name, passwordHash, role } });
  };
  await account('Box Office Admin', 'admin', accounts.admin);
  await account('Ananya Sharma', 'user', accounts.user);
  if (accounts.demoAdmin) await account('Demo Admin', 'admin', accounts.demoAdmin);

  const startsAt = (days: number, hour: number) => {
    const date = clock.now();
    date.setUTCDate(date.getUTCDate() + days);
    date.setUTCHours(hour, 30, 0, 0);
    return date;
  };
  await db
    .insert(events)
    .values(
      SEED_EVENTS.map(([code, name, category, venue, days, hour, price, seats, description]) => ({
        code,
        name,
        category,
        venue,
        description,
        startsAt: startsAt(days, hour),
        ticketPricePaise: toPaise(price),
        seatsAvailable: seats,
        imageUrl: PHOTOS[code] && `/photos/${PHOTOS[code]}.webp`,
      })),
    )
    .onConflictDoNothing();
}
