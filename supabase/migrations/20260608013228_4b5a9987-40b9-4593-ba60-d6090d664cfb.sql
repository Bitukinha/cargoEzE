
-- ENUMS
CREATE TYPE public.app_role AS ENUM ('motorista', 'transportadora');
CREATE TYPE public.swipe_direction AS ENUM ('left', 'right');

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles readable by authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- USER ROLES
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);
GRANT SELECT, INSERT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- TRUCKS (one per driver, but allow multiple)
CREATE TABLE public.trucks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  model TEXT NOT NULL,
  truck_type TEXT NOT NULL,
  capacity_tons NUMERIC NOT NULL,
  plate TEXT,
  preferred_route TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trucks TO authenticated;
GRANT ALL ON public.trucks TO service_role;
ALTER TABLE public.trucks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Trucks readable by authenticated" ON public.trucks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Owner manages truck" ON public.trucks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- FREIGHTS
CREATE TABLE public.freights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transportadora_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  value_cents BIGINT NOT NULL,
  cargo_type TEXT NOT NULL,
  weight_tons NUMERIC NOT NULL,
  truck_type_required TEXT,
  urgency TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.freights TO authenticated;
GRANT ALL ON public.freights TO service_role;
ALTER TABLE public.freights ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Freights readable by authenticated" ON public.freights FOR SELECT TO authenticated USING (true);
CREATE POLICY "Carrier manages own freights" ON public.freights FOR ALL TO authenticated USING (auth.uid() = transportadora_id) WITH CHECK (auth.uid() = transportadora_id);

-- DRIVER SWIPES (driver on freight)
CREATE TABLE public.driver_swipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  freight_id UUID NOT NULL REFERENCES public.freights(id) ON DELETE CASCADE,
  direction swipe_direction NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(driver_id, freight_id)
);
GRANT SELECT, INSERT ON public.driver_swipes TO authenticated;
GRANT ALL ON public.driver_swipes TO service_role;
ALTER TABLE public.driver_swipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Driver inserts own swipes" ON public.driver_swipes FOR INSERT TO authenticated WITH CHECK (auth.uid() = driver_id);
CREATE POLICY "Driver reads own swipes" ON public.driver_swipes FOR SELECT TO authenticated USING (auth.uid() = driver_id);
CREATE POLICY "Carrier reads swipes on their freights" ON public.driver_swipes FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.freights f WHERE f.id = freight_id AND f.transportadora_id = auth.uid())
);

-- CARRIER SWIPES (carrier on driver for a freight)
CREATE TABLE public.carrier_swipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transportadora_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  freight_id UUID NOT NULL REFERENCES public.freights(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  direction swipe_direction NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(freight_id, driver_id)
);
GRANT SELECT, INSERT ON public.carrier_swipes TO authenticated;
GRANT ALL ON public.carrier_swipes TO service_role;
ALTER TABLE public.carrier_swipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Carrier inserts own swipes" ON public.carrier_swipes FOR INSERT TO authenticated WITH CHECK (auth.uid() = transportadora_id);
CREATE POLICY "Carrier reads own swipes" ON public.carrier_swipes FOR SELECT TO authenticated USING (auth.uid() = transportadora_id);
CREATE POLICY "Driver reads carrier swipes about them" ON public.carrier_swipes FOR SELECT TO authenticated USING (auth.uid() = driver_id);

-- MATCHES
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  freight_id UUID NOT NULL REFERENCES public.freights(id) ON DELETE CASCADE,
  driver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transportadora_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(freight_id, driver_id)
);
GRANT SELECT ON public.matches TO authenticated;
GRANT ALL ON public.matches TO service_role;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read matches" ON public.matches FOR SELECT TO authenticated USING (auth.uid() = driver_id OR auth.uid() = transportadora_id);

-- MESSAGES
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants read messages" ON public.messages FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.matches m WHERE m.id = match_id AND (m.driver_id = auth.uid() OR m.transportadora_id = auth.uid()))
);
CREATE POLICY "Participants send messages" ON public.messages FOR INSERT TO authenticated WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (SELECT 1 FROM public.matches m WHERE m.id = match_id AND (m.driver_id = auth.uid() OR m.transportadora_id = auth.uid()))
);

-- MATCH TRIGGER: when both sides swipe right, create match
CREATE OR REPLACE FUNCTION public.try_create_match_from_driver()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.direction = 'right' THEN
    INSERT INTO public.matches (freight_id, driver_id, transportadora_id)
    SELECT cs.freight_id, NEW.driver_id, cs.transportadora_id
    FROM public.carrier_swipes cs
    WHERE cs.freight_id = NEW.freight_id AND cs.driver_id = NEW.driver_id AND cs.direction = 'right'
    ON CONFLICT (freight_id, driver_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER driver_swipe_match AFTER INSERT ON public.driver_swipes FOR EACH ROW EXECUTE FUNCTION public.try_create_match_from_driver();

CREATE OR REPLACE FUNCTION public.try_create_match_from_carrier()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.direction = 'right' THEN
    INSERT INTO public.matches (freight_id, driver_id, transportadora_id)
    SELECT NEW.freight_id, NEW.driver_id, NEW.transportadora_id
    FROM public.driver_swipes ds
    WHERE ds.freight_id = NEW.freight_id AND ds.driver_id = NEW.driver_id AND ds.direction = 'right'
    ON CONFLICT (freight_id, driver_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER carrier_swipe_match AFTER INSERT ON public.carrier_swipes FOR EACH ROW EXECUTE FUNCTION public.try_create_match_from_carrier();

-- AUTO-CREATE PROFILE ON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'phone')
  ON CONFLICT (id) DO NOTHING;

  IF NEW.raw_user_meta_data->>'role' IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, (NEW.raw_user_meta_data->>'role')::app_role)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
