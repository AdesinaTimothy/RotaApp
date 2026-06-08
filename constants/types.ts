export interface ShiftInfo {
  code: string;
  label: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
}

export interface StaffMember {
  id: string;
  name: string;
  empNo: string;
  role: StaffRole;
  contractHours: number;
  schedule: Record<string, string | null>;
}

export type StaffRole =
  | 'Manager'
  | 'Deputy'
  | 'RGN Teamleader (SSN)'
  | 'RGN Team Leader (SSN)'
  | 'SN'
  | 'HCA'
  | 'Clinic Administrator';

export interface RotaData {
  staff: StaffMember[];
  dates: RotaDate[];
  patientCounts: Record<string, PatientCount>;
  lastUpdated: string;
}

export interface RotaDate {
  date: string;
  day: string;
  display: string;
  isWeekend: boolean;
}

export interface PatientCount {
  AM: number;
  PM: number;
  TW: number;
  Ward: number;
}

export interface LoggedInUser {
  empNo: string;
  staffId: string;
  name: string;
  role: StaffRole;
}
