import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RotaData, StaffMember, RotaDate, PatientCount, StaffRole } from '../constants/types';
import { MOCK_ROTA } from '../data/mockRota';

// ─── Config ──────────────────────────────────────────────────────────────────
// Replace with your actual Google Sheets ID and API key once connected
const SHEETS_ID = 'YOUR_GOOGLE_SHEET_ID';
const SHEETS_API_KEY = 'YOUR_GOOGLE_SHEETS_API_KEY';
const SHEET_NAME = 'Jun-Jul 2026';
const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const CACHE_KEY = '@rota_cache';
const LAST_UPDATED_KEY = '@rota_last_updated';

// ─── Google Sheets fetcher ────────────────────────────────────────────────────
const fetchFromGoogleSheets = async (): Promise<RotaData | null> => {
  if (!SHEETS_ID || SHEETS_ID === 'YOUR_GOOGLE_SHEET_ID') return null;

  const url =
    `https://sheets.googleapis.com/v4/spreadsheets/${SHEETS_ID}/values/` +
    `${encodeURIComponent(SHEET_NAME)}!A1:ZZ1000?key=${SHEETS_API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sheets API error: ${res.status}`);
  const json = await res.json();
  return parseSheetData(json.values as string[][]);
};

// ─── Parser: converts raw 2D array → RotaData ────────────────────────────────
const parseSheetData = (rows: string[][]): RotaData => {
  if (!rows || rows.length < 3) throw new Error('Sheet data too short');

  const headerRow = rows[1]; // Row 2: Name | Emp No | Role | Hours | Date1 | Date2...
  const FIXED_COLS = 4;

  // Build date list from header row
  const dates: RotaDate[] = [];
  for (let ci = FIXED_COLS; ci < headerRow.length; ci++) {
    const raw = headerRow[ci]; // e.g. "Mon\n1 Jun"
    if (!raw) continue;
    const parts = raw.replace(/\n/g, ' ').trim().split(' ');
    const day = parts[0] ?? '';
    const num = parts[1] ?? '';
    const month = parts[2] ?? '';
    // Reconstruct ISO date
    const monthNum = new Date(`${num} ${month} 2026`).getMonth() + 1;
    const dateStr = `2026-${String(monthNum).padStart(2,'0')}-${String(num).padStart(2,'0')}`;
    const d = new Date(dateStr);
    dates.push({
      date: dateStr,
      day,
      display: `${num} ${month}`,
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
    });
  }

  // Build staff rows
  const staff: StaffMember[] = [];
  const patientCounts: Record<string, PatientCount> = {};

  for (let ri = 2; ri < rows.length; ri++) {
    const row = rows[ri];
    if (!row || !row[0]) continue;

    const name = row[0]?.trim() ?? '';
    const empNo = row[1]?.trim() ?? '';
    const role = (row[2]?.trim() ?? 'SN') as StaffRole;
    const contractHours = parseFloat(row[3] ?? '0') || 0;

    // Patient count rows
    if (name.includes('Patients')) {
      for (let ci = FIXED_COLS; ci < row.length; ci++) {
        const dateStr = dates[ci - FIXED_COLS]?.date;
        if (!dateStr) continue;
        if (!patientCounts[dateStr]) {
          patientCounts[dateStr] = { AM: 0, PM: 0, TW: 0, Ward: 0 };
        }
        const val = parseInt(row[ci] ?? '0', 10) || 0;
        if (name.includes('AM')) patientCounts[dateStr].AM = val;
        else if (name.includes('PM')) patientCounts[dateStr].PM = val;
        else if (name.includes('TW')) patientCounts[dateStr].TW = val;
        else if (name.includes('Ward')) patientCounts[dateStr].Ward = val;
      }
      continue;
    }

    // Skip header/planning rows
    if (!empNo || name.toUpperCase() === 'NAME') continue;

    const schedule: Record<string, string | null> = {};
    for (let ci = FIXED_COLS; ci < row.length; ci++) {
      const dateStr = dates[ci - FIXED_COLS]?.date;
      if (!dateStr) continue;
      const val = row[ci]?.trim();
      schedule[dateStr] = val || null;
    }

    staff.push({ id: empNo, name, empNo, role, contractHours, schedule });
  }

  return {
    staff,
    dates,
    patientCounts,
    lastUpdated: new Date().toISOString(),
  };
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
interface UseRotaReturn {
  rota: RotaData | null;
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  refresh: () => Promise<void>;
  isConnectedToSheets: boolean;
}

export const useRota = (): UseRotaReturn => {
  const [rota, setRota] = useState<RotaData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isConnected = SHEETS_ID !== 'YOUR_GOOGLE_SHEET_ID';

  // Load from cache
  const loadCache = useCallback(async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      const ts = await AsyncStorage.getItem(LAST_UPDATED_KEY);
      if (cached) {
        setRota(JSON.parse(cached) as RotaData);
        setLastUpdated(ts);
      } else {
        // Fall back to mock data while not connected
        setRota(MOCK_ROTA);
      }
    } catch {
      setRota(MOCK_ROTA);
    }
  }, []);

  // Fetch latest from Sheets (or use mock)
  const refresh = useCallback(async () => {
    try {
      setError(null);
      const fresh = await fetchFromGoogleSheets();
      if (fresh) {
        setRota(fresh);
        setLastUpdated(fresh.lastUpdated);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
        await AsyncStorage.setItem(LAST_UPDATED_KEY, fresh.lastUpdated);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      setError(msg);
      // Keep showing cached / mock data on error
    }
  }, []);

  // On mount: load cache instantly, then fetch fresh
  useEffect(() => {
    let mounted = true;
    (async () => {
      await loadCache();
      if (mounted) setLoading(false);
      await refresh();
    })();
    return () => { mounted = false; };
  }, [loadCache, refresh]);

  // Poll every 5 minutes
  useEffect(() => {
    if (!isConnected) return;
    const schedule = () => {
      pollTimer.current = setTimeout(async () => {
        await refresh();
        schedule();
      }, POLL_INTERVAL_MS);
    };
    schedule();
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [isConnected, refresh]);

  return {
    rota,
    loading,
    error,
    lastUpdated,
    refresh,
    isConnectedToSheets: isConnected,
  };
};
