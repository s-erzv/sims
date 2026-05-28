-- Migration 0002: Fix B-04 — jadwal_sidang.waktu_pelaksanaan missing
-- Date: 2026-05-28
--
-- Problem:
--   Frontend uses jadwal_sidang.waktu_pelaksanaan (single timestamp).
--   Schema stores tanggal (date) + waktu (time) separately.
--
-- Solution:
--   Add waktu_pelaksanaan as a real timestamptz column (NOT generated, so
--   INSERTs from the form can write to it directly). A BEFORE INSERT/UPDATE
--   trigger keeps it consistent with tanggal+waktu in both directions.
--   Asia/Jakarta timezone is the project's operational TZ.

BEGIN;

ALTER TABLE public.jadwal_sidang
  ADD COLUMN IF NOT EXISTS waktu_pelaksanaan timestamp with time zone;

-- Backfill from existing tanggal + waktu
UPDATE public.jadwal_sidang
SET    waktu_pelaksanaan = (tanggal + waktu) AT TIME ZONE 'Asia/Jakarta'
WHERE  waktu_pelaksanaan IS NULL;

-- Allow tanggal/waktu to be optional now (form only sends waktu_pelaksanaan)
ALTER TABLE public.jadwal_sidang ALTER COLUMN tanggal DROP NOT NULL;
ALTER TABLE public.jadwal_sidang ALTER COLUMN waktu   DROP NOT NULL;

CREATE OR REPLACE FUNCTION public.sync_jadwal_sidang_waktu()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- waktu_pelaksanaan provided → derive tanggal + waktu
  IF NEW.waktu_pelaksanaan IS NOT NULL THEN
    NEW.tanggal := (NEW.waktu_pelaksanaan AT TIME ZONE 'Asia/Jakarta')::date;
    NEW.waktu   := (NEW.waktu_pelaksanaan AT TIME ZONE 'Asia/Jakarta')::time;
  -- only tanggal+waktu provided → derive waktu_pelaksanaan
  ELSIF NEW.tanggal IS NOT NULL AND NEW.waktu IS NOT NULL THEN
    NEW.waktu_pelaksanaan := (NEW.tanggal + NEW.waktu) AT TIME ZONE 'Asia/Jakarta';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_jadwal_sidang_waktu ON public.jadwal_sidang;
CREATE TRIGGER trg_sync_jadwal_sidang_waktu
  BEFORE INSERT OR UPDATE OF tanggal, waktu, waktu_pelaksanaan
  ON public.jadwal_sidang
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_jadwal_sidang_waktu();

CREATE INDEX IF NOT EXISTS idx_jadwal_sidang_waktu_pelaksanaan
  ON public.jadwal_sidang (waktu_pelaksanaan);

COMMIT;
