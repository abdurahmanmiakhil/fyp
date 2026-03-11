-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Urologists Table
CREATE TABLE public.urologists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    hospital_name TEXT NOT NULL,
    license_number TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Patient Metadata Table (De-identified)
CREATE TABLE public.patient_metadata (
    patient_id TEXT PRIMARY KEY, -- Using TEXT for de-identified ID (e.g., hash)
    age INTEGER,
    gender TEXT,
    medical_history TEXT,
    assigned_urologist_id UUID REFERENCES public.urologists(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Module A: Data Ingestion Tables

-- Cases Table: Groups all data for a single submission event
CREATE TABLE public.cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    patient_id TEXT REFERENCES public.patient_metadata(patient_id),
    urologist_id UUID REFERENCES public.urologists(id),
    status TEXT DEFAULT 'pending', -- pending, processing, completed
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Biomarkers Table: Stores file paths and metadata for uploaded lab results
CREATE TABLE public.biomarkers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    file_type TEXT NOT NULL, -- 'csv', 'image'
    description TEXT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clinical Notes Table: Stores rich text notes for NLP
CREATE TABLE public.clinical_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_deidentified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Module F: Clinical Decision & Actions
CREATE TABLE public.clinical_decisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE,
    urologist_id UUID REFERENCES public.urologists(id),
    decision_note TEXT,
    prescription JSONB, -- Stores medication details
    referral TEXT,
    follow_up_date DATE,
    agreed_with_ai BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Secure the tables (Row Level Security - Optional but recommended for Supabase)
ALTER TABLE public.urologists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biomarkers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinical_decisions ENABLE ROW LEVEL SECURITY;

-- Policy: Urologists can only see their own data (Example)
-- CREATE POLICY "User data is private" ON public.urologists USING (auth.uid() = id);

