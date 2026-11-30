CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  doctor_id text NOT NULL,
  slot_start timestamptz NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT appointments_doctor_slot_unique UNIQUE (doctor_id, slot_start)
);
CREATE INDEX appointments_user_idx ON public.appointments (user_id, slot_start);
GRANT SELECT, INSERT, DELETE ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Patients view own appointments" ON public.appointments FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Patients book for themselves" ON public.appointments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Patients cancel own appointments" ON public.appointments FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.validate_appointment()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.slot_start <= now() THEN
    RAISE EXCEPTION 'This time has already passed';
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER appointments_validate BEFORE INSERT ON public.appointments
FOR EACH ROW EXECUTE FUNCTION public.validate_appointment();

-- Taken slots for a doctor in a time range, without revealing who booked them.
CREATE OR REPLACE FUNCTION public.taken_slots(_doctor_id text, _from timestamptz, _to timestamptz)
RETURNS SETOF timestamptz LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT slot_start FROM public.appointments
  WHERE doctor_id = _doctor_id AND slot_start >= _from AND slot_start < _to
$$;
REVOKE ALL ON FUNCTION public.taken_slots(text, timestamptz, timestamptz) FROM public;
GRANT EXECUTE ON FUNCTION public.taken_slots(text, timestamptz, timestamptz) TO anon, authenticated;