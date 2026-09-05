CREATE TABLE public.saved_estimates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  project_name TEXT NOT NULL DEFAULT 'Untitled project',
  mode TEXT NOT NULL DEFAULT 'floor',
  currency TEXT NOT NULL DEFAULT 'USD',
  custom_symbol TEXT NOT NULL DEFAULT '',
  total_area NUMERIC NOT NULL DEFAULT 0,
  tiles_to_buy INTEGER NOT NULL DEFAULT 0,
  boxes_required INTEGER NOT NULL DEFAULT 0,
  total_cost NUMERIC NOT NULL DEFAULT 0,
  snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_estimates TO authenticated;
GRANT ALL ON public.saved_estimates TO service_role;

ALTER TABLE public.saved_estimates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own estimates"
  ON public.saved_estimates FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX saved_estimates_user_created_idx ON public.saved_estimates (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$
LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_saved_estimates_updated_at
BEFORE UPDATE ON public.saved_estimates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();