-- ==============================================================================
-- MIGRATION 092: Configurable minimum booking lead time per service type
-- Adds min_advance_days to public.church_service_types so each parish can
-- configure how many days in advance a service must be booked.
-- Defaults: Wedding = 7 days, all other starter/custom services = 1 day.
-- ==============================================================================

BEGIN;

ALTER TABLE public.church_service_types
  ADD COLUMN IF NOT EXISTS min_advance_days INTEGER NOT NULL DEFAULT 1;

ALTER TABLE public.church_service_types
  DROP CONSTRAINT IF EXISTS church_service_types_min_advance_days_check;

ALTER TABLE public.church_service_types
  ADD CONSTRAINT church_service_types_min_advance_days_check
  CHECK (min_advance_days >= 0);

-- Backfill existing wedding services that are still at the default lead time
UPDATE public.church_service_types
SET min_advance_days = 7
WHERE min_advance_days = 1
  AND (
    kind = 'wedding'
    OR (kind IS NULL AND lower(name) ~ '(wedding|marriage|matrimon|kasal)')
  );

-- Update starter template so new parishes receive 7 days for Wedding and 1 for others
CREATE OR REPLACE FUNCTION public.insert_starter_service_types(p_church_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.church_service_types (church_id, name, kind, display_order, min_advance_days)
  SELECT p_church_id, s.name, s.kind, s.ord, s.min_advance_days
  FROM (VALUES
    ('Baptism', 'baptism', 1, 1),
    ('Wedding', 'wedding', 2, 7),
    ('Funeral', 'funeral', 3, 1),
    ('Confirmation', 'confirmation', 4, 1),
    ('Blessing', 'blessing', 5, 1),
    ('Other', 'other', 6, 1)
  ) AS s(name, kind, ord, min_advance_days)
  WHERE NOT EXISTS (
    SELECT 1 FROM public.church_service_types t
    WHERE t.church_id = p_church_id
      AND (t.kind = s.kind OR lower(t.name) = lower(s.name))
  )
  ON CONFLICT DO NOTHING;
END;
$$;

REVOKE ALL ON FUNCTION public.insert_starter_service_types(UUID) FROM PUBLIC, anon, authenticated;

COMMIT;
