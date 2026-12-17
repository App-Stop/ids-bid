// Demo content, transcribed from the Figma file.
import { dueForBarDay } from '../lib/dates.js';

export const USER = { name: 'Hank', initial: 'H' };

/** `email` and `phone` are stored separately; `shown` is the one the customers table lists. */
const contact = (name, email, phone = null, shown = email ?? phone) => ({ name, email, phone, shown });

export const COMPANIES = [
  {
    name: 'Keystone Builders', invitations: 14, bidsSent: 12, bidTotal: 1284000, awarded: 4, awardedTotal: 412500,
    contacts: [
      contact('Dana Brooks', 'dbrooks@keystonebld.com'),
      contact('Ryan Holt', 'rholt@keystonebld.com'),
      contact('Ana Pierce', null, '(404) 555-0167'),
    ],
  },
  {
    name: 'Atlas Contracting', invitations: 11, bidsSent: 10, bidTotal: 968500, awarded: 3, awardedTotal: 286000,
    contacts: [contact('Luis Ortega', 'lortega@atlascontracting.com', '(404) 555-0182', '(404) 555-0182')],
  },
  {
    name: 'Peachtree Builders', invitations: 9, bidsSent: 8, bidTotal: 742300, awarded: 2, awardedTotal: 164800,
    contacts: [contact('Karen Webb', 'kwebb@peachtreebld.com'), contact('Neil Foster', 'nfoster@peachtreebld.com')],
  },
  {
    name: 'Ironline Construction', invitations: 8, bidsSent: 7, bidTotal: 615000, awarded: 2, awardedTotal: 301500,
    contacts: [contact('Sam Patel', 'spatel@ironlinecc.com')],
  },
  {
    name: 'Summit Construction', invitations: 6, bidsSent: 5, bidTotal: 402750, awarded: 1, awardedTotal: 96000,
    contacts: [contact('Jordan Lee', 'jlee@summitcc.com', '(678) 555-0144', '(678) 555-0144')],
  },
  {
    name: 'Harbor Partners', invitations: 7, bidsSent: 6, bidTotal: 388000, awarded: 0, awardedTotal: 0,
    contacts: [
      contact('Erin Cole', 'ecole@harborptrs.com'),
      contact('Paul Dunn', 'pdunn@harborptrs.com'),
      contact('Tess Lowe', 'tlowe@harborptrs.com'),
      contact('Omar Reyes', 'oreyes@harborptrs.com'),
    ],
  },
  {
    name: 'Redline Group', invitations: 5, bidsSent: 4, bidTotal: 226400, awarded: 1, awardedTotal: 58200,
    contacts: [contact('Mia Grant', 'mgrant@redlinegrp.com')],
  },
  {
    name: 'Hensel Builders', invitations: 1, bidsSent: 0, bidTotal: 0, awarded: 0, awardedTotal: 0,
    contacts: [contact('Tom Ruiz', null, '(770) 555-0110')],
  },
];

/** Known from earlier invitations but never posted, so not a customer yet. */
export const EARLIER_GCS = [{ name: 'Sun Valley Builders', invitations: 1, contacts: [] }];

export const gcEntry = (company, link = '') => {
  const c = COMPANIES.find((x) => x.name === company)?.contacts[0];
  return { company, contact: c?.name ?? '', reach: c?.shown ?? '', link };
};

const job = (bidNo, rack, name, day, estimator, status, printed, gcs, extra = {}) => ({
  bidNo, rack, name, estimator, status, printed,
  due: dueForBarDay(day),
  printedBy: printed ? { by: 'Pat', on: '11/24' } : null,
  gcs: gcs.map((g) => gcEntry(g)),
  amount: null, siteVisit: null, outcome: 'Pending', awardedAmount: null, declined: null,
  lastChange: { who: 'Hank', what: 'posted it to the calendar', when: '11/23, 8:30 AM' },
  notes: [],
  ...extra,
});

export const JOBS = [
  job('23914', '61-E', 'Smyrna Clinic Demo', '2026-11-30', 'Hank', 'Delivered', true, ['Ironline Construction'], {
    printedBy: { by: 'Pat', on: '11/23' },
    amount: 224500, outcome: 'Awarded', awardedAmount: 218000,
    lastChange: { who: 'Hank', what: 'marked it Awarded', when: '12/02, 10:15 AM' },
    notes: [
      { who: 'Hank', when: '12/02, 10:15 AM', text: 'Awarded at $218,000. Start date to follow.', tone: 'hank' },
      { who: 'Mark', when: '11/23, 4:05 PM', text: 'Plans printed, rack 61-E.', tone: 'pat' },
    ],
  }),
  job('23915', '62-A', 'Gwinnett Admin Building Gut', '2026-12-01', 'Hank', 'Declined', true, ['Ironline Construction'], {
    declined: { by: 'Hank', on: '11/28' },
    lastChange: { who: 'Hank', what: 'declined it', when: '11/28, 1:20 PM' },
  }),
  job('23916', '62-B', 'Concourse B Restroom Refresh', '2026-12-02', 'Mark', 'Delivered', true, ['Keystone Builders', 'Atlas Contracting']),
  job('23917', '62-C', 'Decatur Library Renovation', '2026-12-02', 'Mark', 'Not prepared', true, ['Peachtree Builders']),
  job('23925', '62-D', 'Westside Market Fit-out', '2026-12-03', 'Hank', 'Not prepared', true,
    ['Keystone Builders', 'Summit Construction', 'Redline Group'], {
      siteVisit: '2026-12-04',
      lastChange: { who: 'Mark', what: 'marked plans printed', when: '11/24, 9:12 AM' },
      notes: [
        { who: 'Mark', when: '11/25, 2:40 PM', text: 'Site visit Friday 10 AM. Ceilings stay.', tone: 'mark' },
        { who: 'Hank', when: '11/24, 9:12 AM', text: 'Plans printed, rack 62-D.', tone: 'pat' },
      ],
    }),
  job('23926', '62-E', 'Peachtree Center Tower Fl 12–14', '2026-12-04', 'Mark', 'Not prepared', false, ['Peachtree Builders', 'Harbor Partners']),
  job('23927', '63-A', 'Midtown Medical Lab Renovation', '2026-12-08', 'Unassigned', 'Not prepared', false, ['Atlas Contracting']),
  job('23928', '63-B', 'Buckhead Office Lobby Demo', '2026-12-09', 'Hank', 'Not prepared', true, ['Ironline Construction']),
  job('23929', '63-C', 'Northside Clinic Expansion', '2026-12-09', 'Unassigned', 'Not prepared', false, ['Keystone Builders']),
  job('23930', '63-D', 'Emory Dorm Floors 2–4', '2026-12-09', 'Sam', 'Not prepared', true, ['Summit Construction', 'Atlas Contracting']),
  job('23931', '63-E', 'Sandy Springs Retail Shell', '2026-12-09', 'Hank', 'Not prepared', false, ['Redline Group']),
  job('23932', '64-A', 'Airport Hotel Corridor Demo', '2026-12-09', 'Unassigned', 'Not prepared', false, ['Harbor Partners']),
  job('23933', '64-B', 'Decatur Courthouse Annex', '2026-12-11', 'Mark', 'Not prepared', false, ['Peachtree Builders']),
  job('23934', '64-C', 'Marietta School Gym Demo', '2026-12-15', 'Unassigned', 'Not prepared', false, ['Keystone Builders']),
  job('23935', '64-D', 'Roswell Bank Branch', '2026-12-16', 'Hank', 'Not prepared', false, ['Atlas Contracting', 'Ironline Construction']),
  job('23936', '64-E', 'Cobb Galleria Suite 400', '2026-12-18', 'Mark', 'Not prepared', false, ['Harbor Partners']),
  job('23937', '65-A', 'Alpharetta Lab Fit-out', '2026-12-22', 'Unassigned', 'Not prepared', false, ['Summit Construction']),
  job('23801', '58-C', 'Midtown Office Gut', '2026-09-10', 'Mark', 'Declined', true, ['Keystone Builders'], {
    due: '2026-09-12', printedBy: { by: 'Pat', on: '09/01' }, declined: { by: 'Mark', on: '09/08' },
    lastChange: { who: 'Mark', what: 'declined it', when: '09/08, 11:05 AM' },
  }),
];

export const INBOX = [
  {
    id: 'lenox-square', group: 'Today', type: 'invitation', title: 'Lenox Square Food Court Demo', initials: 'KB',
    from: 'Keystone Builders', time: '8:15 AM', at: '2026-12-02T08:15', unread: true,
    received: 'Received 5 times by 3 people from 3 GCs', receivedPlain: true,
    due: '2026-12-18', dateFlag: 'Email says “Friday the 18th”',
    gcs: [
      gcEntry('Keystone Builders', 'plans.keystonebld.com/lenox-food-court'),
      gcEntry('Atlas Contracting', 'atlasgc.com/bids/lenox-square'),
      gcEntry('Summit Construction', 'summitcon.com/itb/4471'),
    ],
  },
  {
    id: 'westside-site-visit', group: 'Today', type: 'siteVisit', title: 'Site visit update for Westside Market Fit-out', initials: 'KB',
    from: 'Keystone Builders', time: '9:05 AM', at: '2026-12-02T09:05', unread: true,
    sender: 'Dana Brooks', matchedBid: '23925', siteVisit: '2026-12-04',
    excerpt: '"Site walk for Westside Market is Friday 12/4 at 10 AM. Meet at the loading dock on Bolton Rd."',
  },
  {
    id: 'decatur-courthouse', group: 'Today', type: 'invitation', title: 'Decatur Courthouse Annex', initials: 'PB',
    from: 'Peachtree Builders', time: '8:42 AM', at: '2026-12-02T08:42', unread: true,
    due: '2026-12-15', gcs: [gcEntry('Peachtree Builders')],
  },
  {
    id: 'emory-dorm', group: 'Earlier', type: 'invitation', title: 'Emory Dorm Floors 2–4', initials: 'SC',
    from: 'Summit Construction', time: 'Yesterday', at: '2026-12-01T15:00',
    received: 'Received 2 times by 2 people from 1 GC',
    due: '2026-12-11', gcs: [gcEntry('Summit Construction')],
  },
  {
    id: 'airport-hotel', group: 'Earlier', type: 'invitation', title: 'Airport Hotel Corridor Demo', initials: 'HP',
    from: 'Harbor Partners', time: 'Yesterday', at: '2026-12-01T11:00',
    due: '2026-12-11', gcs: [gcEntry('Harbor Partners')],
  },
  {
    id: 'marietta-gym', group: 'Earlier', type: 'invitation', title: 'Marietta School Gym Demo', initials: 'KB',
    from: 'Keystone Builders', time: 'Nov 30', at: '2026-11-30T16:00',
    due: '2026-12-17', dateFlag: 'Confirm it against the email', gcs: [gcEntry('Keystone Builders')],
  },
  {
    id: 'kennesaw-warehouse', group: 'Earlier', type: 'invitation', title: 'Kennesaw Warehouse Offices', initials: 'RG',
    from: 'Redline Group', time: 'Nov 30', at: '2026-11-30T10:00',
    due: '2026-12-23', gcs: [gcEntry('Redline Group')],
  },
];
