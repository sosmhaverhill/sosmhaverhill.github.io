export const timeZone = 'America/New_York';
export const churchAddress = '21 Wingate St., Haverhill, MA 01832';
export const instagram = 'https://www.instagram.com/sosministry_24/';

export const weekly = [
  {
    id: 'bible-study',
    title: 'Bible Study',
    day: 2,
    time: '19:00',
    description: 'Read and discuss Scripture together in an in-depth study. Bring a Bible and your questions.',
  },
  {
    id: 'discipleship',
    title: 'Q&A / Discipleship',
    day: 4,
    time: '19:00',
    description: 'Bring your questions about Scripture and talk through how to live it out with fellow disciples.',
  },
  {
    id: 'shabbat',
    title: 'Shabbat Service',
    day: 6,
    time: '17:00',
    description: 'Set apart the Sabbath with worship, prayer, and Scripture teaching. Visitors are welcome.',
  },
];

export const specialEvents = [
  {
    id: 'lafayette-square-outreach',
    title: 'Lafayette Square Outreach',
    shortTitle: 'Square Outreach',
    category: 'outreach',
    date: '2026-12-05',
    time: '11:30',
    location: 'Lafayette Square, Haverhill, MA',
    shortLocation: 'Haverhill, MA',
    description: 'Join the ministry in Lafayette Square for sidewalk outreach and prayer for our Haverhill neighbors.',
    image: './assets/outreach.webp',
  },
  {
    id: 'festival-of-lights',
    title: 'Hanukkah Festival of Lights',
    shortTitle: 'Festival of Lights',
    category: 'celebration',
    date: '2026-12-12',
    time: '17:00',
    location: churchAddress,
    shortLocation: 'SOSM, Haverhill',
    description: 'Celebrate Hanukkah together during Shabbat. Our theme is “Jesus is the light of the world” (John 8:12).',
    note: 'To contribute to the celebration, speak with the ministry team at a gathering.',
    replaces: 'shabbat',
    image: './assets/celebration.webp',
  },
  {
    id: 'boards-and-blessings',
    title: 'Women’s Fellowship: Boards & Blessings',
    shortTitle: 'Boards & Blessings',
    category: 'fellowship',
    date: '2026-12-20',
    time: '11:30',
    location: churchAddress,
    shortLocation: 'SOSM, Haverhill',
    description: 'Come make prayer boards together and enjoy a variety of themed charcuterie boards.',
    note: 'Bring a prayer board, decorative supplies to share, and a pork-free charcuterie board. Reach out to Jessica or Shaniel if you need help with supplies.',
    registration: 'https://docs.google.com/forms/d/e/1FAIpQLSfmwrFjlV0dXWCAT00oLdvUepmySvvQWS0kGJ05-ZllsHvc0Q/viewform',
    image: './assets/boards-and-blessings.webp',
    flyer: true,
  },
  {
    id: 'mens-axe-throwing',
    title: 'Men’s Fellowship Axe Throwing',
    shortTitle: 'Men’s Fellowship',
    category: 'fellowship',
    date: '2026-12-27',
    time: '12:00',
    location: 'Par28, 23 South Broadway, Unit 10, Salem, NH 03079',
    shortLocation: 'Par28, Salem, NH',
    description: 'Join the men of SOSM for an afternoon of axe throwing and fellowship at Par28.',
    price: '$25 per person',
    registration: 'https://docs.google.com/forms/d/e/1FAIpQLSeyd7-rMuHAOYxLYffcZGlKo2K8-hxvTixeUIv-GzsjzEf83g/viewform',
    registrationDeadline: '2026-12-22',
    note: 'Please sign up by Tuesday, December 22. Food is available for purchase separately at Par28. Speak with Pastor Jorge if cost is a concern.',
    image: './assets/fellowship.webp',
  },
];

export const categories = {
  weekly: 'Weekly gathering',
  celebration: 'Celebration',
  fellowship: 'Fellowship',
  outreach: 'Outreach',
};

const churchDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
});
const churchClockFormat = new Intl.DateTimeFormat('en-US', {
  timeZone, hour12: false, hourCycle: 'h23', year: 'numeric', month: '2-digit',
  day: '2-digit', hour: '2-digit', minute: '2-digit',
});

export function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

export function churchToday() {
  const parts = Object.fromEntries(churchDateFormat.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  return new Date(`${parts.year}-${parts.month}-${parts.day}T12:00:00Z`);
}

export function asDate(key) {
  return new Date(`${key}T12:00:00Z`);
}

export function addDays(date, count) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + count);
  return next;
}

export function firstOfMonth(date, offset = 0) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1, 12));
}

export function formatDate(date, options) {
  return new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(date);
}

export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`;
}

function weeklyOn(date) {
  const key = dateKey(date);
  return weekly.filter(service => service.day === date.getUTCDay()).map(service => {
    const replacement = specialEvents.find(event => event.date === key && event.replaces === service.id);
    const description = replacement ? `This week’s ${service.title} includes the ${replacement.title} celebration.` : service.description;
    return { ...service, description, date: key, category: 'weekly', location: churchAddress };
  });
}

export function eventsOn(date, filter = 'all') {
  const specials = specialEvents.filter(event => event.date === dateKey(date));
  if (filter === 'weekly') return weeklyOn(date);
  if (filter !== 'all') return specials.filter(event => event.category === filter);
  const services = weeklyOn(date).filter(service => !specials.some(event => event.replaces === service.id));
  return [...specials, ...services].sort((a, b) => a.time.localeCompare(b.time));
}

export function upcomingWeekly(from, includeReplaced = false) {
  const events = [];
  for (let offset = 0; offset < 14 && events.length < 3; offset += 1) {
    const date = addDays(from, offset);
    const services = includeReplaced ? weeklyOn(date) : eventsOn(date).filter(event => event.category === 'weekly');
    events.push(...services);
  }
  return events;
}

export function resolveEvent(id, date) {
  const special = specialEvents.find(event => event.id === id);
  if (special) return special;
  const specific = date && /^\d{4}-\d{2}-\d{2}$/.test(date) && asDate(date);
  if (specific && !Number.isNaN(specific.getTime()) && dateKey(specific) === date) {
    return weeklyOn(specific).find(service => service.id === id);
  }
  return upcomingWeekly(churchToday(), true).find(service => service.id === id);
}

function easternInstant(date, time) {
  const target = Date.parse(`${date}T${time}:00Z`);
  const parts = Object.fromEntries(churchClockFormat.formatToParts(new Date(target)).map(({ type, value }) => [type, value]));
  const clockHours = parts.hour === '24' ? '00' : parts.hour;
  const local = Date.parse(`${parts.year}-${parts.month}-${parts.day}T${clockHours}:${parts.minute}:00Z`);
  return new Date(target * 2 - local);
}

function calendarTimestamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeCalendarText(text) {
  return text.replaceAll('\\', '\\\\').replaceAll('\n', '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;');
}

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let output = '';
  let length = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (length + size > 75) {
      output += '\r\n ';
      length = 1;
    }
    output += char;
    length += size;
  }
  return output;
}

export function calendarFile(event) {
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sword of the Spirit Ministry//Events//EN',
    'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${event.id}-${event.date}@sosm.events`,
    `DTSTAMP:${calendarTimestamp(new Date())}`,
    `DTSTART:${calendarTimestamp(easternInstant(event.date, event.time))}`,
    `SUMMARY:${escapeCalendarText(event.title)}`,
    `DESCRIPTION:${escapeCalendarText(event.description)}`,
    `LOCATION:${escapeCalendarText(event.location)}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].map(foldCalendarLine).join('\r\n');
}
