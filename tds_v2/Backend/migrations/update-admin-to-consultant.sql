-- Migration: Update ADMIN role to CONSULTANT
-- This migration changes the user role enum from ADMIN to CONSULTANT

-- Step 1: Update existing users with ADMIN role to CONSULTANT
-- Note: This needs to be done before altering the enum type

-- For PostgreSQL, we need to:
-- 1. Add CONSULTANT to the enum type
-- 2. Update all ADMIN values to CONSULTANT
-- 3. Remove ADMIN from the enum type

-- First, let's see if we need to add CONSULTANT to enum (it might already exist)
-- If CONSULTANT doesn't exist in enum, add it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum 
    WHERE enumlabel = 'CONSULTANT' 
    AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_users_role')
  ) THEN
    ALTER TYPE enum_users_role ADD VALUE 'CONSULTANT';
  END IF;
END$$;

-- Update all users with role 'ADMIN' to 'CONSULTANT'
UPDATE users SET role = 'CONSULTANT' WHERE role = 'ADMIN';

-- Note: Removing ADMIN from enum is complex in PostgreSQL and requires recreating the type
-- For now, we'll leave ADMIN in the enum but it won't be used
-- If you need to remove it completely, you'll need to:
-- 1. Create a new enum type without ADMIN
-- 2. Alter the column to use the new type
-- 3. Drop the old enum type

-- Verification query (run this to check):
-- SELECT role, COUNT(*) FROM users GROUP BY role;
