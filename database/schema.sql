-- Shift OS · Production PostgreSQL / Supabase Database Schema
-- Mirrors src/services/shiftSqlEngine.js 1:1 for seamless local-to-cloud deployment
-- Copyright (c) 2026 Brian Jess Ragaza. All Rights Reserved.

CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tin TEXT NOT NULL,
  sss_id TEXT,
  philhealth_id TEXT,
  pagibig_id TEXT,
  rdo TEXT,
  city TEXT,
  country TEXT DEFAULT 'PH',
  bank_partner TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  company_id TEXT REFERENCES companies(id),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL,
  cost_center TEXT,
  branch TEXT,
  employment_type TEXT DEFAULT 'Regular',
  hire_date DATE,
  monthly_basic NUMERIC(12,2) NOT NULL DEFAULT 0,
  de_minimis_monthly NUMERIC(12,2) DEFAULT 0,
  tin TEXT,
  sss TEXT,
  philhealth TEXT,
  pagibig TEXT,
  bank TEXT,
  bank_account TEXT,
  vl_balance NUMERIC(5,2) DEFAULT 15,
  sl_balance NUMERIC(5,2) DEFAULT 15,
  biometric_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS dtr_logs (
  id TEXT PRIMARY KEY,
  employee_id TEXT REFERENCES employees(id),
  log_date DATE NOT NULL,
  shift_code TEXT,
  time_in TEXT,
  time_out TEXT,
  source TEXT DEFAULT 'Web-Bundy',
  geo_location TEXT,
  late_mins INTEGER DEFAULT 0,
  ot_hours NUMERIC(5,2) DEFAULT 0,
  status TEXT DEFAULT 'Verified',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS filings_requests (
  id TEXT PRIMARY KEY,
  employee_id TEXT REFERENCES employees(id),
  request_type TEXT NOT NULL,
  date_range TEXT NOT NULL,
  hours_or_days TEXT,
  reason TEXT,
  status TEXT DEFAULT 'Pending',
  filed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payroll_runs (
  id TEXT PRIMARY KEY,
  company_id TEXT REFERENCES companies(id),
  cutoff_label TEXT NOT NULL,
  frequency TEXT DEFAULT 'semi-monthly',
  status TEXT DEFAULT 'Draft',
  total_gross NUMERIC(14,2) DEFAULT 0,
  total_net NUMERIC(14,2) DEFAULT 0,
  total_bir_tax NUMERIC(14,2) DEFAULT 0,
  locked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS loans (
  id TEXT PRIMARY KEY,
  employee_id TEXT REFERENCES employees(id),
  loan_type TEXT NOT NULL,
  principal NUMERIC(12,2) NOT NULL,
  monthly_amort NUMERIC(12,2) NOT NULL,
  remaining NUMERIC(12,2) NOT NULL,
  start_date DATE,
  maturity DATE,
  status TEXT DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  category TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_trail (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
