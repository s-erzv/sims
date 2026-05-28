-- Migration 0001: Fix B-01 — penetapan_dosen.id_mahasiswa missing
-- Date: 2026-05-28
--
-- Problem:
--   Frontend code at 13 callsites queries penetapan_dosen.id_mahasiswa,
--   but schema only stores id_judul. Result: HTTP 400 PGRST 42703.
--
-- Solution:
--   Denormalize id_mahasiswa onto penetapan_dosen, backfill from judul,
--   keep in sync via BEFORE INSERT/UPDATE trigger. Bidirectional: if INSERT
--   gives id_mahasiswa only (current plotting code), trigger looks up the
--   latest approved judul for that student and fills id_judul.

BEGIN;

-- 1. Add column (nullable initially for backfill)
ALTER TABLE public.penetapan_dosen
  ADD COLUMN IF NOT EXISTS id_mahasiswa uuid;

-- 2. Backfill from existing id_judul
UPDATE public.penetapan_dosen pd
SET    id_mahasiswa = j.id_mahasiswa
FROM   public.judul j
WHERE  j.id_judul = pd.id_judul
  AND  pd.id_mahasiswa IS NULL;

-- 3. FK to mahasiswa (CASCADE so deleting a mahasiswa cleans up plotting)
ALTER TABLE public.penetapan_dosen
  DROP CONSTRAINT IF EXISTS penetapan_dosen_id_mahasiswa_fkey;
ALTER TABLE public.penetapan_dosen
  ADD CONSTRAINT penetapan_dosen_id_mahasiswa_fkey
  FOREIGN KEY (id_mahasiswa) REFERENCES public.mahasiswa(id_mahasiswa) ON DELETE CASCADE;

-- 4. Index for the new join column
CREATE INDEX IF NOT EXISTS idx_penetapan_dosen_id_mahasiswa
  ON public.penetapan_dosen (id_mahasiswa);

-- 5. Allow id_judul to remain nullable (already is per schema), so plotting
--    INSERTs that only supply id_mahasiswa+id_dosen+peran will work.

-- 6. Sync trigger: keep id_judul and id_mahasiswa consistent on write.
CREATE OR REPLACE FUNCTION public.sync_penetapan_dosen_keys()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- If id_judul present but id_mahasiswa missing → derive from judul
  IF NEW.id_judul IS NOT NULL AND NEW.id_mahasiswa IS NULL THEN
    SELECT id_mahasiswa INTO NEW.id_mahasiswa
    FROM   public.judul
    WHERE  id_judul = NEW.id_judul;
  END IF;

  -- If id_mahasiswa present but id_judul missing → pick latest approved judul,
  -- else latest by date. Plotting normally only runs after judul disetujui.
  IF NEW.id_mahasiswa IS NOT NULL AND NEW.id_judul IS NULL THEN
    SELECT id_judul INTO NEW.id_judul
    FROM   public.judul
    WHERE  id_mahasiswa = NEW.id_mahasiswa
    ORDER  BY (status = 'disetujui') DESC, tanggal_pengajuan DESC
    LIMIT  1;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_penetapan_dosen_keys ON public.penetapan_dosen;
CREATE TRIGGER trg_sync_penetapan_dosen_keys
  BEFORE INSERT OR UPDATE OF id_mahasiswa, id_judul
  ON public.penetapan_dosen
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_penetapan_dosen_keys();

COMMIT;
