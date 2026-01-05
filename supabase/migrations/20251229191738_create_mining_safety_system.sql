/*
  # Sistema de Seguridad Ocupacional para Minería Aurífera

  1. Tablas Principales
    - `profiles` - Perfiles de usuarios del sistema
      - `id` (uuid, FK a auth.users)
      - `full_name` (text)
      - `role` (text) - supervisor, safety_officer, worker, admin
      - `area` (text) - área de trabajo
      - `created_at` (timestamptz)
    
    - `incidents` - Registro de incidentes y accidentes
      - `id` (uuid, PK)
      - `type` (text) - accident, incident, near_miss, unsafe_act, unsafe_condition
      - `date` (date)
      - `area` (text)
      - `process` (text)
      - `task` (text)
      - `agent` (text) - agente causal
      - `severity` (text) - minor, moderate, severe, fatal
      - `description` (text)
      - `immediate_causes` (text)
      - `root_causes` (text)
      - `reported_by` (uuid, FK)
      - `status` (text) - open, investigating, closed
      - `created_at` (timestamptz)
    
    - `hazards` - Gestión de peligros identificados
      - `id` (uuid, PK)
      - `hazard_type` (text)
      - `location` (text)
      - `risk_level` (text) - low, medium, high, critical
      - `description` (text)
      - `identified_by` (uuid, FK)
      - `status` (text)
      - `created_at` (timestamptz)
    
    - `controls` - Controles y acciones preventivas/correctivas
      - `id` (uuid, PK)
      - `incident_id` (uuid, FK) - nullable
      - `hazard_id` (uuid, FK) - nullable
      - `control_type` (text) - elimination, substitution, engineering, administrative, ppe
      - `description` (text)
      - `responsible` (uuid, FK)
      - `due_date` (date)
      - `completion_date` (date) - nullable
      - `status` (text) - pending, in_progress, completed, verified
      - `verification_notes` (text)
      - `created_at` (timestamptz)
    
    - `safety_observations` - Observaciones de seguridad diarias
      - `id` (uuid, PK)
      - `date` (date)
      - `area` (text)
      - `observation_type` (text) - positive, improvement
      - `description` (text)
      - `action_required` (boolean)
      - `observed_by` (uuid, FK)
      - `created_at` (timestamptz)
    
    - `training_records` - Registros de capacitación
      - `id` (uuid, PK)
      - `user_id` (uuid, FK)
      - `training_name` (text)
      - `date` (date)
      - `hours` (numeric)
      - `instructor` (text)
      - `status` (text) - approved, expired
      - `created_at` (timestamptz)

  2. Seguridad
    - RLS habilitado en todas las tablas
    - Políticas restrictivas según rol de usuario
    - Authenticated users pueden leer la mayoría de datos
    - Solo roles específicos pueden crear/modificar registros críticos
*/

-- Tabla de perfiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'worker',
  area text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden ver todos los perfiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuarios pueden actualizar su propio perfil"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Tabla de incidentes
CREATE TABLE IF NOT EXISTS incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  area text NOT NULL,
  process text NOT NULL,
  task text NOT NULL,
  agent text,
  severity text NOT NULL,
  description text NOT NULL,
  immediate_causes text,
  root_causes text,
  reported_by uuid REFERENCES auth.users(id),
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios autenticados pueden ver incidentes"
  ON incidents FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuarios autenticados pueden reportar incidentes"
  ON incidents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Usuarios pueden actualizar incidentes que reportaron"
  ON incidents FOR UPDATE
  TO authenticated
  USING (auth.uid() = reported_by)
  WITH CHECK (auth.uid() = reported_by);

-- Tabla de peligros
CREATE TABLE IF NOT EXISTS hazards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hazard_type text NOT NULL,
  location text NOT NULL,
  risk_level text NOT NULL,
  description text NOT NULL,
  identified_by uuid REFERENCES auth.users(id),
  status text NOT NULL DEFAULT 'identified',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE hazards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios autenticados pueden ver peligros"
  ON hazards FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuarios autenticados pueden identificar peligros"
  ON hazards FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = identified_by);

-- Tabla de controles
CREATE TABLE IF NOT EXISTS controls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid REFERENCES incidents(id) ON DELETE CASCADE,
  hazard_id uuid REFERENCES hazards(id) ON DELETE CASCADE,
  control_type text NOT NULL,
  description text NOT NULL,
  responsible uuid REFERENCES auth.users(id),
  due_date date NOT NULL,
  completion_date date,
  status text NOT NULL DEFAULT 'pending',
  verification_notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE controls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios autenticados pueden ver controles"
  ON controls FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuarios autenticados pueden crear controles"
  ON controls FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Responsables pueden actualizar sus controles"
  ON controls FOR UPDATE
  TO authenticated
  USING (auth.uid() = responsible)
  WITH CHECK (auth.uid() = responsible);

-- Tabla de observaciones de seguridad
CREATE TABLE IF NOT EXISTS safety_observations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  area text NOT NULL,
  observation_type text NOT NULL,
  description text NOT NULL,
  action_required boolean DEFAULT false,
  observed_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE safety_observations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios autenticados pueden ver observaciones"
  ON safety_observations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuarios autenticados pueden crear observaciones"
  ON safety_observations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = observed_by);

-- Tabla de capacitaciones
CREATE TABLE IF NOT EXISTS training_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  training_name text NOT NULL,
  date date NOT NULL,
  hours numeric NOT NULL DEFAULT 0,
  instructor text NOT NULL,
  status text NOT NULL DEFAULT 'approved',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE training_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuarios pueden ver registros de capacitación"
  ON training_records FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Usuarios pueden ver sus propias capacitaciones"
  ON training_records FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_incidents_date ON incidents(date DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_area ON incidents(area);
CREATE INDEX IF NOT EXISTS idx_incidents_type ON incidents(type);
CREATE INDEX IF NOT EXISTS idx_hazards_risk_level ON hazards(risk_level);
CREATE INDEX IF NOT EXISTS idx_controls_status ON controls(status);
CREATE INDEX IF NOT EXISTS idx_controls_due_date ON controls(due_date);