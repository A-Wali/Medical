-- GreenCare Clinic & OPD Management Software - SQLite Schema

CREATE TABLE IF NOT EXISTS clinic_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  clinic_name TEXT NOT NULL DEFAULT 'GreenCare Clinic & OPD',
  tagline TEXT DEFAULT 'Compassionate Care, Modern Medicine',
  address TEXT DEFAULT 'Plot 14, Block C, Gulshan-e-Iqbal, Karachi',
  phone TEXT DEFAULT '021-34812345',
  email TEXT DEFAULT 'info@greencare.pk',
  logo_url TEXT DEFAULT '',
  currency TEXT DEFAULT 'Rs.',
  slip_header_note TEXT DEFAULT 'Please keep this slip for your turn.',
  slip_footer_note TEXT DEFAULT 'Thank you for visiting GreenCare Clinic.',
  show_doctor_fee_on_slip INTEGER DEFAULT 1,
  show_vitals_on_rx INTEGER DEFAULT 1,
  auto_backup_enabled INTEGER DEFAULT 1,
  auto_backup_time TEXT DEFAULT '23:00',
  gdrive_connected INTEGER DEFAULT 0,
  gdrive_email TEXT DEFAULT '',
  gdrive_tokens_json TEXT DEFAULT '',
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS backup_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  size_bytes INTEGER DEFAULT 0,
  backup_type TEXT DEFAULT 'manual', -- 'manual' | 'scheduled'
  gdrive_status TEXT DEFAULT 'Pending Sync', -- 'Pending Sync' | 'Synced' | 'Failed'
  gdrive_file_id TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Receptionist', -- 'Super Admin' | 'Doctor' | 'Receptionist'
  doctor_id INTEGER DEFAULT NULL,
  permissions_json TEXT NOT NULL DEFAULT '{}',
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctor_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  category_id INTEGER REFERENCES doctor_categories(id),
  qualification TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  room_no TEXT DEFAULT '',
  consultation_fee REAL NOT NULL DEFAULT 1000,
  per_patient_payout REAL NOT NULL DEFAULT 700,
  working_days TEXT DEFAULT 'Mon,Tue,Wed,Thu,Fri,Sat',
  timing_slot TEXT DEFAULT '09:00 AM - 02:00 PM',
  is_available INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mr_no TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  age INTEGER DEFAULT 0,
  gender TEXT DEFAULT 'Male',
  phone TEXT DEFAULT '',
  cnic TEXT DEFAULT '',
  address TEXT DEFAULT '',
  blood_group TEXT DEFAULT '',
  allergies TEXT DEFAULT '',
  photo_url TEXT DEFAULT '',
  bp TEXT DEFAULT '',
  temp TEXT DEFAULT '',
  pulse TEXT DEFAULT '',
  weight TEXT DEFAULT '',
  spo2 TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_date TEXT NOT NULL,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id),
  patient_id INTEGER NOT NULL REFERENCES patients(id),
  token_number INTEGER NOT NULL,
  token_code TEXT NOT NULL,
  fee_amount REAL NOT NULL DEFAULT 0,
  payment_status TEXT DEFAULT 'Paid', -- 'Paid' | 'Unpaid' | 'Waived'
  status TEXT DEFAULT 'Waiting', -- 'Waiting' | 'In Consultation' | 'Checked' | 'Cancelled'
  bp TEXT DEFAULT '',
  temp TEXT DEFAULT '',
  pulse TEXT DEFAULT '',
  weight TEXT DEFAULT '',
  spo2 TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  checked_at TEXT DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_id INTEGER REFERENCES tokens(id),
  patient_id INTEGER NOT NULL REFERENCES patients(id),
  doctor_id INTEGER NOT NULL REFERENCES doctors(id),
  complaints TEXT DEFAULT '',
  diagnosis TEXT DEFAULT '',
  medicines_json TEXT DEFAULT '[]', -- [{name, dosage, frequency, duration, instructions}]
  lab_tests TEXT DEFAULT '',
  advice TEXT DEFAULT '',
  follow_up_date TEXT DEFAULT '',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS referrals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL REFERENCES patients(id),
  doctor_id INTEGER NOT NULL REFERENCES doctors(id),
  token_id INTEGER REFERENCES tokens(id),
  referral_type TEXT DEFAULT 'Lab', -- 'Lab' | 'Specialist' | 'Hospital' | 'Imaging'
  referred_to TEXT NOT NULL,
  reason TEXT DEFAULT '',
  urgency TEXT DEFAULT 'Routine', -- 'Routine' | 'Urgent'
  status TEXT DEFAULT 'Pending', -- 'Pending' | 'Completed'
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL, -- 'Nurse' | 'Receptionist' | 'Dispenser' | 'Lab Tech' | 'Ward Boy' | 'Accountant'
  phone TEXT DEFAULT '',
  cnic TEXT DEFAULT '',
  shift TEXT DEFAULT 'Morning (08:00 AM - 04:00 PM)',
  salary REAL DEFAULT 0,
  joining_date TEXT DEFAULT '',
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS doctor_payouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  doctor_id INTEGER NOT NULL REFERENCES doctors(id),
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  checked_patients_count INTEGER NOT NULL DEFAULT 0,
  per_patient_rate REAL NOT NULL DEFAULT 0,
  total_payout REAL NOT NULL DEFAULT 0,
  payment_method TEXT DEFAULT 'Cash', -- 'Cash' | 'Bank Transfer'
  reference_no TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  paid_by INTEGER REFERENCES users(id),
  paid_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clinic_expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  expense_date TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Supplies', -- 'Rent' | 'Electricity' | 'Supplies' | 'Staff Salary' | 'Maintenance' | 'Equipment' | 'Other'
  title TEXT NOT NULL,
  amount REAL NOT NULL DEFAULT 0,
  payment_method TEXT DEFAULT 'Cash',
  notes TEXT DEFAULT '',
  created_by INTEGER REFERENCES users(id),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medicines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  generic_name TEXT DEFAULT '',
  default_dosage TEXT DEFAULT '1 tab',
  default_frequency TEXT DEFAULT 'BD (Twice Daily)',
  default_duration TEXT DEFAULT '5 days',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
