import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type IncidentType = 'accident' | 'incident' | 'near_miss' | 'unsafe_act' | 'unsafe_condition';
export type Severity = 'minor' | 'moderate' | 'severe' | 'fatal';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type ControlType = 'elimination' | 'substitution' | 'engineering' | 'administrative' | 'ppe';
export type UserRole = 'worker' | 'supervisor' | 'safety_officer' | 'admin';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  area: string;
  created_at: string;
}

export interface Incident {
  id: string;
  type: IncidentType;
  date: string;
  area: string;
  process: string;
  task: string;
  agent: string;
  severity: Severity;
  description: string;
  immediate_causes?: string;
  root_causes?: string;
  reported_by: string;
  status: string;
  created_at: string;
}

export interface Hazard {
  id: string;
  hazard_type: string;
  location: string;
  risk_level: RiskLevel;
  description: string;
  identified_by: string;
  status: string;
  created_at: string;
}

export interface Control {
  id: string;
  incident_id?: string;
  hazard_id?: string;
  control_type: ControlType;
  description: string;
  responsible: string;
  due_date: string;
  completion_date?: string;
  status: string;
  verification_notes?: string;
  created_at: string;
}
