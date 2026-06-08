import { ShiftInfo } from './types';

// Shift colour palette — matches the physical rota sheet.
export const SHIFT_COLORS: Record<string, ShiftInfo> = {
  LD: {
    code: 'LD', label: 'Long Day',
    backgroundColor: '#FFFFFF', textColor: '#1a1a1a', borderColor: '#d0d0d0',
  },
  'TWL-L': {
    code: 'TWL-L', label: 'Twilight Late',
    backgroundColor: '#B8D4F0', textColor: '#0d3b6e', borderColor: '#7aadd6',
  },
  'TWL-S': {
    code: 'TWL-S', label: 'Twilight Short',
    backgroundColor: '#C5DCF5', textColor: '#0d3b6e', borderColor: '#7aadd6',
  },
  'ES.75': {
    code: 'ES.75', label: 'Early Short',
    backgroundColor: '#FFE066', textColor: '#7a5c00', borderColor: '#d4a800',
  },
  AL: {
    code: 'AL', label: 'Annual Leave',
    backgroundColor: '#F4A7B9', textColor: '#7b1030', borderColor: '#e07090',
  },
  'AL LD': {
    code: 'AL LD', label: 'Annual Leave + Long Day',
    backgroundColor: '#F4A7B9', textColor: '#7b1030', borderColor: '#e07090',
  },
  NIC: {
    code: 'NIC', label: 'Night',
    backgroundColor: '#1E3A5F', textColor: '#FFFFFF', borderColor: '#1E3A5F',
  },
  MAT: {
    code: 'MAT', label: 'Maternity',
    backgroundColor: '#FADADD', textColor: '#9b2335', borderColor: '#e8a0aa',
  },
  ADM1: {
    code: 'ADM1', label: 'Admin (Manager)',
    backgroundColor: '#FFD9B3', textColor: '#7a3800', borderColor: '#e0a060',
  },
  ADM2: {
    code: 'ADM2', label: 'Admin (Clinic)',
    backgroundColor: '#FFD9B3', textColor: '#7a3800', borderColor: '#e0a060',
  },
  OFF: {
    code: 'OFF', label: 'Day Off',
    backgroundColor: '#E8E8E8', textColor: '#888888', borderColor: '#cccccc',
  },
  RD: {
    code: 'RD', label: 'Rest Day',
    backgroundColor: '#D4EDDA', textColor: '#1a5c30', borderColor: '#82c898',
  },
  TRAIN: {
    code: 'TRAIN', label: 'Training',
    backgroundColor: '#CC0000', textColor: '#FFFFFF', borderColor: '#CC0000',
  },
  RAIN: {
    code: 'RAIN', label: 'Rain',
    backgroundColor: '#CC0000', textColor: '#FFFFFF', borderColor: '#CC0000',
  },
  TEAM: {
    code: 'TEAM', label: 'Team Day',
    backgroundColor: '#6FA8DC', textColor: '#0B3A6B', borderColor: '#4a86be',
  },
};

export const getShiftInfo = (code: string | null | undefined): ShiftInfo => {
  if (!code) return { code: '', label: '', backgroundColor: '#F5F5F5', textColor: '#CCCCCC', borderColor: '#E0E0E0' };
  return SHIFT_COLORS[code] ?? { code, label: code, backgroundColor: '#F0F0F0', textColor: '#555555', borderColor: '#cccccc' };
};

// Role accent colours
export const ROLE_COLORS: Record<string, string> = {
  Manager:                 '#C00000',
  Deputy:                  '#E74C3C',
  'RGN Teamleader (SSN)': '#d4a800',
  'RGN Team Leader (SSN)':'#d4a800',
  SN:                      '#3182ce',
  HCA:                     '#38a169',
  'Clinic Administrator':  '#7030A0',
};

// Avatar colour from emp ID (matches mockup hsl trick)
export const avatarColor = (id: string): string => {
  const numeric = parseInt(id, 10);
  const hue = (isNaN(numeric)
    ? id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
    : numeric) % 360;
  return `hsl(${hue}, 55%, 60%)`;
};

export const BRAND = {
  // Dark navy gradient colours from mockup
  darkest:    '#0a1628',
  dark:       '#1a3a5c',
  mid:        '#2d5a8e',
  accent:     '#3182ce',
  accentLight:'#63b3ed',
  accentBg:   '#ebf8ff',
  accentBorder:'#bee3f8',
  // UI
  background: '#f8fafc',
  surface:    '#ffffff',
  border:     '#f0f0f0',
  text:       '#1e293b',
  subtext:    '#64748b',
  muted:      '#94a3b8',
  // Status
  success:    '#68d391',
  danger:     '#FC8181',
};
