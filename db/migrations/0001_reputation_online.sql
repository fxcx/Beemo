DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticator') THEN
    RAISE EXCEPTION 'Create/configure the PostgREST authenticator role before applying this migration.';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'beemo_authenticated') THEN
    CREATE ROLE beemo_authenticated NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'beemo_service') THEN
    CREATE ROLE beemo_service NOLOGIN;
  END IF;
  GRANT beemo_authenticated, beemo_service TO authenticator;
END
$$;

CREATE TABLE IF NOT EXISTS public.reputation_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  full_name text NOT NULL,
  password_hash text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reputation_businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text NOT NULL,
  logo_url text,
  description text NOT NULL DEFAULT '',
  google_review_url text,
  public_enabled boolean NOT NULL DEFAULT false CHECK (NOT public_enabled OR google_review_url IS NOT NULL),
  show_approved_reviews boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reputation_business_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.reputation_users(id) ON DELETE CASCADE,
  business_id uuid NOT NULL REFERENCES public.reputation_businesses(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('BUSINESS_ADMIN', 'BUSINESS_VIEWER')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, business_id)
);

CREATE TABLE IF NOT EXISTS public.reputation_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.reputation_businesses(id) ON DELETE RESTRICT,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL CHECK (length(btrim(comment)) BETWEEN 10 AND 2000),
  moderation_status text NOT NULL DEFAULT 'PENDING'
    CHECK (moderation_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  dedupe_token uuid NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  moderated_at timestamptz,
  moderated_by uuid REFERENCES public.reputation_users(id) ON DELETE SET NULL,
  UNIQUE (business_id, dedupe_token)
);

CREATE INDEX IF NOT EXISTS reputation_members_user_idx
  ON public.reputation_business_members (user_id, business_id);
CREATE INDEX IF NOT EXISTS reputation_reviews_business_date_idx
  ON public.reputation_reviews (business_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS reputation_reviews_business_status_date_idx
  ON public.reputation_reviews (business_id, moderation_status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS public.reputation_submission_limits (
  fingerprint text NOT NULL,
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL CHECK (request_count > 0),
  PRIMARY KEY (fingerprint, window_start)
);

CREATE OR REPLACE FUNCTION public.reputation_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;

ALTER TABLE public.reputation_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reputation_businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reputation_business_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reputation_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reputation_submission_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS reputation_members_read_self ON public.reputation_business_members;
CREATE POLICY reputation_members_read_self ON public.reputation_business_members
  FOR SELECT TO beemo_authenticated
  USING (user_id = public.reputation_current_user_id());

DROP POLICY IF EXISTS reputation_users_service_read_active ON public.reputation_users;
CREATE POLICY reputation_users_service_read_active ON public.reputation_users
  FOR SELECT TO beemo_service
  USING (is_active);

DROP POLICY IF EXISTS reputation_businesses_read_member ON public.reputation_businesses;
CREATE POLICY reputation_businesses_read_member ON public.reputation_businesses
  FOR SELECT TO beemo_authenticated
  USING (EXISTS (
    SELECT 1 FROM public.reputation_business_members m
    WHERE m.business_id = reputation_businesses.id
      AND m.user_id = public.reputation_current_user_id()
  ));

DROP POLICY IF EXISTS reputation_businesses_service_read_public ON public.reputation_businesses;
CREATE POLICY reputation_businesses_service_read_public ON public.reputation_businesses
  FOR SELECT TO beemo_service
  USING (public_enabled);

DROP POLICY IF EXISTS reputation_businesses_update_admin ON public.reputation_businesses;
CREATE POLICY reputation_businesses_update_admin ON public.reputation_businesses
  FOR UPDATE TO beemo_authenticated
  USING (EXISTS (
    SELECT 1 FROM public.reputation_business_members m
    WHERE m.business_id = reputation_businesses.id
      AND m.user_id = public.reputation_current_user_id()
      AND m.role = 'BUSINESS_ADMIN'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.reputation_business_members m
    WHERE m.business_id = reputation_businesses.id
      AND m.user_id = public.reputation_current_user_id()
      AND m.role = 'BUSINESS_ADMIN'
  ));

DROP POLICY IF EXISTS reputation_reviews_read_member ON public.reputation_reviews;
CREATE POLICY reputation_reviews_read_member ON public.reputation_reviews
  FOR SELECT TO beemo_authenticated
  USING (EXISTS (
    SELECT 1 FROM public.reputation_business_members m
    WHERE m.business_id = reputation_reviews.business_id
      AND m.user_id = public.reputation_current_user_id()
  ));

DROP POLICY IF EXISTS reputation_reviews_update_admin ON public.reputation_reviews;
CREATE POLICY reputation_reviews_update_admin ON public.reputation_reviews
  FOR UPDATE TO beemo_authenticated
  USING (EXISTS (
    SELECT 1 FROM public.reputation_business_members m
    WHERE m.business_id = reputation_reviews.business_id
      AND m.user_id = public.reputation_current_user_id()
      AND m.role = 'BUSINESS_ADMIN'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.reputation_business_members m
    WHERE m.business_id = reputation_reviews.business_id
      AND m.user_id = public.reputation_current_user_id()
      AND m.role = 'BUSINESS_ADMIN'
  ));

DROP POLICY IF EXISTS reputation_reviews_delete_admin ON public.reputation_reviews;
CREATE POLICY reputation_reviews_delete_admin ON public.reputation_reviews
  FOR DELETE TO beemo_authenticated
  USING (EXISTS (
    SELECT 1 FROM public.reputation_business_members m
    WHERE m.business_id = reputation_reviews.business_id
      AND m.user_id = public.reputation_current_user_id()
      AND m.role = 'BUSINESS_ADMIN'
  ));

DROP POLICY IF EXISTS reputation_reviews_service_read_approved ON public.reputation_reviews;
CREATE POLICY reputation_reviews_service_read_approved ON public.reputation_reviews
  FOR SELECT TO beemo_service
  USING (moderation_status = 'APPROVED');

DROP POLICY IF EXISTS reputation_reviews_service_insert_pending ON public.reputation_reviews;
CREATE POLICY reputation_reviews_service_insert_pending ON public.reputation_reviews
  FOR INSERT TO beemo_service
  WITH CHECK (
    moderation_status = 'PENDING'
    AND EXISTS (
      SELECT 1 FROM public.reputation_businesses b
      WHERE b.id = reputation_reviews.business_id AND b.public_enabled
    )
  );

DROP POLICY IF EXISTS reputation_submission_limits_service_all ON public.reputation_submission_limits;
CREATE POLICY reputation_submission_limits_service_all ON public.reputation_submission_limits
  FOR ALL TO beemo_service
  USING (true)
  WITH CHECK (true);

GRANT USAGE ON SCHEMA public TO beemo_authenticated, beemo_service;
GRANT SELECT ON public.reputation_business_members, public.reputation_businesses,
  public.reputation_reviews TO beemo_authenticated;
GRANT UPDATE ON public.reputation_businesses TO beemo_authenticated;
GRANT UPDATE, DELETE ON public.reputation_reviews TO beemo_authenticated;
GRANT SELECT ON public.reputation_users, public.reputation_businesses,
  public.reputation_reviews TO beemo_service;
GRANT INSERT ON public.reputation_reviews TO beemo_service;
GRANT ALL ON public.reputation_submission_limits TO beemo_service;
GRANT EXECUTE ON FUNCTION public.reputation_current_user_id() TO beemo_authenticated;

CREATE OR REPLACE FUNCTION public.reputation_summary(p_business_ids uuid[])
RETURNS jsonb
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'total', count(*),
    'average', round(avg(rating)::numeric, 2),
    'pending', count(*) FILTER (WHERE moderation_status = 'PENDING'),
    'approved', count(*) FILTER (WHERE moderation_status = 'APPROVED'),
    'rejected', count(*) FILTER (WHERE moderation_status = 'REJECTED'),
    'distribution', jsonb_build_object(
      '1', count(*) FILTER (WHERE rating = 1),
      '2', count(*) FILTER (WHERE rating = 2),
      '3', count(*) FILTER (WHERE rating = 3),
      '4', count(*) FILTER (WHERE rating = 4),
      '5', count(*) FILTER (WHERE rating = 5)
    )
  )
  FROM public.reputation_reviews
  WHERE business_id = ANY(p_business_ids)
$$;

CREATE OR REPLACE FUNCTION public.reputation_allow_submission(
  p_fingerprint text,
  p_limit integer,
  p_window_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  v_window_start timestamptz;
  v_request_count integer;
BEGIN
  IF length(p_fingerprint) < 32 OR p_limit < 1 OR p_window_seconds < 1 THEN
    RAISE EXCEPTION 'Invalid rate limit parameters.';
  END IF;

  v_window_start := to_timestamp(
    floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds
  );
  INSERT INTO public.reputation_submission_limits (fingerprint, window_start, request_count)
  VALUES (p_fingerprint, v_window_start, 1)
  ON CONFLICT (fingerprint, window_start)
  DO UPDATE SET request_count = reputation_submission_limits.request_count + 1
  RETURNING request_count INTO v_request_count;

  DELETE FROM public.reputation_submission_limits
  WHERE window_start < now() - interval '2 days';

  RETURN v_request_count <= p_limit;
END
$$;

GRANT EXECUTE ON FUNCTION public.reputation_summary(uuid[]) TO beemo_authenticated;
GRANT EXECUTE ON FUNCTION public.reputation_allow_submission(text, integer, integer) TO beemo_service;
REVOKE ALL ON FUNCTION public.reputation_allow_submission(text, integer, integer) FROM PUBLIC;
