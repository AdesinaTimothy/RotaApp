import { RotaData } from '../constants/types';

// Anonymized sample data — used when the real generated mockRota.ts isn't present
// (e.g. in a fresh clone of the repo). Replace by running `parse_rota.py` against
// your own Excel file to generate `data/mockRota.ts`.

const start = new Date();
start.setHours(0, 0, 0, 0);
// Find the most recent Monday so the sample looks current
start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

const dates = Array.from({ length: 35 }, (_, i) => {
  const d = new Date(start);
  d.setDate(start.getDate() + i);
  const iso = d.toISOString().split('T')[0];
  return {
    date: iso,
    day: d.toLocaleDateString('en-GB', { weekday: 'short' }),
    display: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    isWeekend: d.getDay() === 0 || d.getDay() === 6,
  };
});

const SAMPLE_STAFF = [
  { id: '100001', name: 'Alex Carter',   role: 'Manager',                  hours: 187.5 },
  { id: '100002', name: 'Jordan Lee',    role: 'Deputy',                   hours: 187.5 },
  { id: '100003', name: 'Sam Patel',     role: 'RGN Teamleader (SSN)',     hours: 187.5 },
  { id: '100004', name: 'Riley Chen',    role: 'RGN Teamleader (SSN)',     hours: 187.5 },
  { id: '100005', name: 'Morgan Davis',  role: 'SN',                       hours: 187.5 },
  { id: '100006', name: 'Casey Kim',     role: 'SN',                       hours: 187.5 },
  { id: '100007', name: 'Taylor Singh',  role: 'SN',                       hours: 187.5 },
  { id: '100008', name: 'Jamie Wong',    role: 'SN',                       hours: 187.5 },
  { id: '100009', name: 'Robin Hall',    role: 'HCA',                      hours: 187.5 },
  { id: '100010', name: 'Quinn Reyes',   role: 'HCA',                      hours: 187.5 },
  { id: '100011', name: 'Avery Nguyen',  role: 'HCA',                      hours: 187.5 },
  { id: '100012', name: 'Drew Bennett',  role: 'Clinic Administrator',     hours: 162.5 },
];

const SHIFT_BY_ROLE: Record<string, string[]> = {
  Manager: ['ADM1', 'ADM1', 'ADM1', 'ADM1', 'ADM1', 'OFF', 'OFF'],
  Deputy:  ['ADM1', 'ADM1', 'ADM1', 'ADM1', 'ADM1', 'OFF', 'OFF'],
  'RGN Teamleader (SSN)': ['LD', 'NIC', 'OFF', 'LD', 'NIC', 'OFF', 'OFF'],
  SN:                     ['LD', 'LD', 'TWL-L', 'OFF', 'LD', 'OFF', 'OFF'],
  HCA:                    ['LD', 'OFF', 'LD', 'LD', 'OFF', 'OFF', 'OFF'],
  'Clinic Administrator': ['ADM2', 'ADM2', 'ADM2', 'ADM2', 'ADM2', 'OFF', 'OFF'],
};

export const SAMPLE_ROTA: RotaData = {
  dates,
  lastUpdated: new Date().toISOString(),
  patientCounts: Object.fromEntries(
    dates.filter(d => !d.isWeekend).map(d => [d.date, { AM: 8, PM: 8, TW: 8, Ward: 0 }])
  ),
  staff: SAMPLE_STAFF.map(s => ({
    id:            s.id,
    name:          s.name,
    empNo:         s.id,
    role:          s.role as any,
    contractHours: s.hours,
    schedule: Object.fromEntries(
      dates.map((d, i) => [d.date, SHIFT_BY_ROLE[s.role][i % 7]])
    ),
  })),
};
