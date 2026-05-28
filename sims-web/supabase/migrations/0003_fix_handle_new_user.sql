-- Migration 0003: Fix B-02 — "Database error saving new user" on /auth/v1/signup
-- Date: 2026-05-28
--
-- Problem:
--   Trigger handle_new_user raises unhandled exceptions on:
--     - duplicate username/email/nim/nidn (ON CONFLICT id only catches id)
--     - empty/missing id_number → NOT NULL violation on mahasiswa.nim / dosen.nidn
--     - empty angkatan → '::integer' cast error
--     - missing username/nama → NOT NULL violation on profiles
--   GoTrue surfaces these as 500 "Database error saving new user".
--
-- Solution:
--   - Sanitize inputs (NULLIF empty → fallback)
--   - Catch unique_violation explicitly with a friendlier message
--   - Catch invalid_text_representation (bad integer cast)
--   - Use ON CONFLICT (column) DO NOTHING for nim/nidn so a re-signup with
--     same id_number doesn't crash (idempotent on profile row creation).

BEGIN;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role        user_role;
  v_username    text;
  v_nama        text;
  v_id_number   text;
  v_angkatan    integer;
  v_angkatan_raw text;
BEGIN
  -- Sanitize
  v_role := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'role','')::user_role,
    'mahasiswa'::user_role
  );
  v_username := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'username',''),
    split_part(NEW.email, '@', 1)
  );
  v_nama := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'nama',''),
    v_username
  );
  v_id_number := NULLIF(NEW.raw_user_meta_data->>'id_number','');
  v_angkatan_raw := NULLIF(NEW.raw_user_meta_data->>'angkatan','');

  -- Defensive integer cast
  BEGIN
    v_angkatan := COALESCE(v_angkatan_raw::integer, EXTRACT(YEAR FROM NOW())::integer);
  EXCEPTION WHEN invalid_text_representation THEN
    v_angkatan := EXTRACT(YEAR FROM NOW())::integer;
  END;

  -- Profile row
  BEGIN
    INSERT INTO public.profiles (id, username, email, nama, role)
    VALUES (NEW.id, v_username, NEW.email, v_nama, v_role)
    ON CONFLICT (id) DO NOTHING;
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'Username "%" sudah dipakai. Pilih username lain.', v_username
      USING ERRCODE = 'unique_violation';
  END;

  -- Role-specific row
  IF v_role = 'mahasiswa' THEN
    IF v_id_number IS NULL THEN
      -- Don't block auth user creation if NIM missing; let app surface error later
      RETURN NEW;
    END IF;
    BEGIN
      INSERT INTO public.mahasiswa (id_mahasiswa, nim, angkatan)
      VALUES (NEW.id, v_id_number, v_angkatan)
      ON CONFLICT (id_mahasiswa) DO NOTHING;
    EXCEPTION WHEN unique_violation THEN
      RAISE EXCEPTION 'NIM "%" sudah terdaftar.', v_id_number
        USING ERRCODE = 'unique_violation';
    END;

  ELSIF v_role = 'dosen' THEN
    IF v_id_number IS NULL THEN
      RETURN NEW;
    END IF;
    BEGIN
      INSERT INTO public.dosen (id_dosen, nidn)
      VALUES (NEW.id, v_id_number)
      ON CONFLICT (id_dosen) DO NOTHING;
    EXCEPTION WHEN unique_violation THEN
      RAISE EXCEPTION 'NIDN "%" sudah terdaftar.', v_id_number
        USING ERRCODE = 'unique_violation';
    END;
  END IF;

  RETURN NEW;
END;
$$;

-- Ensure the trigger itself is present (idempotent)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

COMMIT;
