-- Schema migration for Project Oasis

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create planned_legs table
CREATE TABLE IF NOT EXISTS planned_legs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    start_hub_id INTEGER NOT NULL,
    end_hub_id INTEGER NOT NULL,
    departure_time TIME NOT NULL,
    days_of_week INTEGER[] NOT NULL, -- 1=Monday, 7=Sunday
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create live_beacons table
CREATE TABLE IF NOT EXISTS live_beacons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
    username TEXT NOT NULL, -- cached username for quick frontend rendering
    hub_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('driver', 'passenger')),
    destination_hub_id INTEGER NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create billing_reports table
CREATE TABLE IF NOT EXISTS billing_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    username TEXT NOT NULL DEFAULT 'Anonymized Commuter',
    toll_amount NUMERIC(10, 2) NOT NULL,
    camera_fee NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    riding TEXT NOT NULL,
    mpp_name TEXT NOT NULL,
    blurred_receipt_url TEXT, -- base64 representation of the redacted document
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_live_beacons_status ON live_beacons(status);
CREATE INDEX IF NOT EXISTS idx_live_beacons_expires_at ON live_beacons(expires_at);
CREATE INDEX IF NOT EXISTS idx_planned_legs_matching ON planned_legs(start_hub_id, end_hub_id);
