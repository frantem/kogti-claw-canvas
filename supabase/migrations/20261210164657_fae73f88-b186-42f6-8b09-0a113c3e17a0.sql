-- Loyalty card: guests, their devices, visits and the studio tag settings
CREATE TABLE public.loyalty_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text NOT NULL UNIQUE,
  name text NOT NULL,
  consent_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.loyalty_devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id uuid NOT NULL REFERENCES public.loyalty_cards(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX loyalty_devices_card_id_idx ON public.loyalty_devices (card_id);

CREATE TABLE public.loyalty_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id uuid NOT NULL REFERENCES public.loyalty_cards(id) ON DELETE CASCADE,
  source text NOT NULL DEFAULT 'scan',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX loyalty_visits_card_id_created_idx ON public.loyalty_visits (card_id, created_at DESC);
CREATE INDEX loyalty_visits_created_idx ON public.loyalty_visits (created_at DESC);

CREATE TABLE public.loyalty_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  station_token text NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', ''),
  cooldown_hours integer NOT NULL DEFAULT 12 CHECK (cooldown_hours BETWEEN 1 AND 720),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE, DELETE ON public.loyalty_cards TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.loyalty_visits TO authenticated;
GRANT SELECT, UPDATE ON public.loyalty_settings TO authenticated;
GRANT ALL ON public.loyalty_cards, public.loyalty_devices, public.loyalty_visits, public.loyalty_settings TO service_role;

ALTER TABLE public.loyalty_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loyalty_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage loyalty cards" ON public.loyalty_cards
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins manage loyalty visits" ON public.loyalty_visits
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admins manage loyalty settings" ON public.loyalty_settings
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
-- loyalty_devices: no policies on purpose, only the functions below touch it.

CREATE TRIGGER update_loyalty_cards_updated_at BEFORE UPDATE ON public.loyalty_cards
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_loyalty_settings_updated_at BEFORE UPDATE ON public.loyalty_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.loyalty_settings (id) VALUES (true);

-- Admin list: one row per guest with visit totals (runs with the caller's rights)
CREATE VIEW public.loyalty_cards_overview WITH (security_invoker = true) AS
SELECT c.id, c.phone, c.name, c.created_at,
       count(v.id)::integer AS total_visits,
       max(v.created_at) AS last_visit_at
FROM public.loyalty_cards c
LEFT JOIN public.loyalty_visits v ON v.card_id = c.id
GROUP BY c.id;
GRANT SELECT ON public.loyalty_cards_overview TO authenticated;
GRANT ALL ON public.loyalty_cards_overview TO service_role;

-- Internal helpers (not callable from the browser)
CREATE FUNCTION public.loyalty_card_json(_card_id uuid) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'name', c.name,
    'total_visits', (SELECT count(*) FROM public.loyalty_visits v WHERE v.card_id = c.id),
    'last_visit_at', (SELECT max(v.created_at) FROM public.loyalty_visits v WHERE v.card_id = c.id)
  )
  FROM public.loyalty_cards c WHERE c.id = _card_id
$$;

CREATE FUNCTION public.loyalty_try_stamp(_card_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _hours integer;
  _last timestamptz;
BEGIN
  PERFORM 1 FROM public.loyalty_cards WHERE id = _card_id FOR UPDATE;
  SELECT cooldown_hours INTO _hours FROM public.loyalty_settings;
  SELECT max(created_at) INTO _last FROM public.loyalty_visits WHERE card_id = _card_id;
  IF _last IS NOT NULL AND _last > now() - make_interval(hours => _hours) THEN
    RETURN false;
  END IF;
  INSERT INTO public.loyalty_visits (card_id, source) VALUES (_card_id, 'scan');
  RETURN true;
END;
$$;

CREATE FUNCTION public.loyalty_token_hash(_token text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT encode(sha256(convert_to(_token, 'UTF8')), 'hex')
$$;

-- Guest scans the studio tag: marks a visit, registering the guest first if needed
CREATE FUNCTION public.loyalty_check_in(
  p_station text,
  p_device text DEFAULT NULL,
  p_phone text DEFAULT NULL,
  p_name text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _card_id uuid;
  _stamped boolean;
  _new_device text;
  _is_new boolean := false;
  _name text := btrim(coalesce(p_name, ''));
BEGIN
  IF p_station IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.loyalty_settings WHERE station_token = p_station
  ) THEN
    RETURN jsonb_build_object('status', 'invalid_station');
  END IF;

  IF p_device IS NOT NULL AND length(p_device) <= 200 THEN
    SELECT card_id INTO _card_id FROM public.loyalty_devices
    WHERE token_hash = public.loyalty_token_hash(p_device);
  END IF;

  IF _card_id IS NULL THEN
    IF p_phone IS NULL THEN
      RETURN jsonb_build_object('status', 'need_registration');
    END IF;
    IF p_phone !~ '^[0-9]{10,15}$' OR length(_name) NOT BETWEEN 1 AND 60 THEN
      RETURN jsonb_build_object('status', 'invalid_input');
    END IF;

    SELECT id INTO _card_id FROM public.loyalty_cards WHERE phone = p_phone;
    IF _card_id IS NULL THEN
      INSERT INTO public.loyalty_cards (phone, name) VALUES (p_phone, _name)
      ON CONFLICT (phone) DO NOTHING RETURNING id INTO _card_id;
      IF _card_id IS NULL THEN
        SELECT id INTO _card_id FROM public.loyalty_cards WHERE phone = p_phone;
      ELSE
        _is_new := true;
      END IF;
    END IF;

    _new_device := gen_random_uuid()::text || gen_random_uuid()::text;
    INSERT INTO public.loyalty_devices (card_id, token_hash)
    VALUES (_card_id, public.loyalty_token_hash(_new_device));
  END IF;

  _stamped := public.loyalty_try_stamp(_card_id);

  RETURN jsonb_build_object(
    'status', CASE WHEN _stamped THEN 'stamped' ELSE 'cooldown' END,
    'is_new', _is_new,
    'device_token', _new_device,
    'card', public.loyalty_card_json(_card_id)
  );
END;
$$;

-- Guest opens their card on a phone that already has it
CREATE FUNCTION public.loyalty_get_card(p_device text) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _card_id uuid;
BEGIN
  IF p_device IS NOT NULL AND length(p_device) <= 200 THEN
    SELECT card_id INTO _card_id FROM public.loyalty_devices
    WHERE token_hash = public.loyalty_token_hash(p_device);
  END IF;
  IF _card_id IS NULL THEN
    RETURN jsonb_build_object('status', 'unknown');
  END IF;
  RETURN jsonb_build_object('status', 'ok', 'card', public.loyalty_card_json(_card_id));
END;
$$;

REVOKE EXECUTE ON FUNCTION public.loyalty_card_json(uuid) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.loyalty_try_stamp(uuid) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.loyalty_token_hash(text) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.loyalty_check_in(text, text, text, text) FROM public;
REVOKE EXECUTE ON FUNCTION public.loyalty_get_card(text) FROM public;
GRANT EXECUTE ON FUNCTION public.loyalty_check_in(text, text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.loyalty_get_card(text) TO anon, authenticated, service_role;

-- Guest phone numbers are protected by the admin check, so a signed-in user
-- must not be able to make themselves an admin by editing their own profile.
CREATE FUNCTION public.prevent_profile_role_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only an administrator can change a role';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prevent_profile_role_change() FROM public, anon, authenticated;
CREATE TRIGGER prevent_profile_role_change BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_change();