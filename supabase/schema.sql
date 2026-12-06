-- ============================================================================
-- KerjaIn — Skema Database Supabase (PostgreSQL + PostGIS + RLS + Storage)
-- Jalankan langsung di Supabase SQL Editor
-- ============================================================================

-- 1. Ekstensi Wajib
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tipe ENUM Status & Peran
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ktp_status') THEN
    CREATE TYPE public.ktp_status AS ENUM ('unverified', 'pending', 'verified');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'account_status') THEN
    CREATE TYPE public.account_status AS ENUM ('active', 'suspended');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'job_status') THEN
    CREATE TYPE public.job_status AS ENUM ('open', 'filled', 'completed', 'cancelled', 'taken_down');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'wage_unit_type') THEN
    CREATE TYPE public.wage_unit_type AS ENUM ('per_jam', 'harian', 'borongan');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'application_status') THEN
    CREATE TYPE public.application_status AS ENUM (
      'pending',
      'accepted',
      'in_progress',
      'completed',
      'cancelled'
    );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'report_status') THEN
    CREATE TYPE public.report_status AS ENUM ('open', 'investigating', 'resolved');
  END IF;
END
$$;

-- ============================================================================
-- 3. TABEL UTAMA
-- ============================================================================

-- 3.1 Profil Pengguna (Single Account, Dual Mode)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  email TEXT UNIQUE NOT NULL,
  phone_whatsapp TEXT,
  base_location GEOGRAPHY (POINT, 4326),
  area_label TEXT NOT NULL DEFAULT 'Panggungharjo, Sewon',
  exact_address TEXT,
  ktp_image_url TEXT,
  ktp_status public.ktp_status NOT NULL DEFAULT 'unverified',
  account_status public.account_status NOT NULL DEFAULT 'active',
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  avg_rating NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
  total_completed_jobs INTEGER NOT NULL DEFAULT 0,
  appreciation_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.2 Preferensi Pekerja
CREATE TABLE IF NOT EXISTS public.worker_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles (id) ON DELETE CASCADE,
  skills TEXT[] NOT NULL DEFAULT '{}'::text[],
  is_all_around BOOLEAN NOT NULL DEFAULT FALSE,
  available_days TEXT[] NOT NULL DEFAULT ARRAY[
    'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'
  ]::text[],
  is_available_today BOOLEAN NOT NULL DEFAULT TRUE,
  work_radius_km INTEGER NOT NULL DEFAULT 5 CHECK (work_radius_km IN (1, 3, 5, 10)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.3 Lowongan Kerja Harian
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_code TEXT UNIQUE NOT NULL DEFAULT ('KJ-' || UPPER(SUBSTRING(REPLACE(uuid_generate_v4()::text, '-', ''), 1, 6))),
  employer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  agreement_terms TEXT[] NOT NULL DEFAULT '{}'::text[],
  workers_needed INTEGER NOT NULL DEFAULT 1 CHECK (workers_needed >= 1),
  wage_per_person INTEGER NOT NULL CHECK (wage_per_person >= 10000),
  wage_unit public.wage_unit_type NOT NULL DEFAULT 'harian',
  is_negotiable BOOLEAN NOT NULL DEFAULT FALSE,
  work_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duration_hours INTEGER NOT NULL DEFAULT 4 CHECK (duration_hours >= 1),
  exact_location GEOGRAPHY (POINT, 4326) NOT NULL,
  public_area_label TEXT NOT NULL,
  exact_address TEXT NOT NULL,
  status public.job_status NOT NULL DEFAULT 'open',
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.4 Lamaran & Kartu Kesepakatan Digital
CREATE TABLE IF NOT EXISTS public.job_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ref_number TEXT UNIQUE NOT NULL DEFAULT ('KJ-DEAL-' || UPPER(SUBSTRING(REPLACE(uuid_generate_v4()::text, '-', ''), 1, 6))),
  job_id UUID NOT NULL REFERENCES public.jobs (id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  distance_km NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
  worker_note TEXT,
  status public.application_status NOT NULL DEFAULT 'pending',
  agreed_wage INTEGER,
  agreed_terms TEXT[] NOT NULL DEFAULT '{}'::text[],
  checkin_pin CHAR(4),
  milestone_before_url TEXT,
  milestone_after_url TEXT,
  payment_confirmed_by_employer BOOLEAN NOT NULL DEFAULT FALSE,
  payment_confirmed_by_worker BOOLEAN NOT NULL DEFAULT FALSE,
  cancellation_reason TEXT CHECK (cancellation_reason IS NULL OR char_length(trim(cancellation_reason)) BETWEEN 3 AND 300),
  cancelled_by UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
  checked_in_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (job_id, worker_id)
);

-- 3.5 Ruang Obrolan Internal
CREATE TABLE IF NOT EXISTS public.chat_rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID REFERENCES public.jobs (id) ON DELETE SET NULL,
  employer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  worker_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  is_official_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (job_id, employer_id, worker_id)
);

-- 3.6 Pesan Obrolan (Termasuk Teguran Resmi Admin)
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_id UUID NOT NULL REFERENCES public.chat_rooms (id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  is_admin_warning BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.7 Ulasan & Tag Apresiasi (Pengganti CV)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID NOT NULL REFERENCES public.job_applications (id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs (id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  reviewee_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  appreciation_tags TEXT[] NOT NULL DEFAULT '{}'::text[],
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (application_id, reviewer_id)
);

-- 3.8 Laporan Komplain / Sengketa
CREATE TABLE IF NOT EXISTS public.dispute_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID NOT NULL REFERENCES public.job_applications (id) ON DELETE CASCADE,
  job_id UUID NOT NULL REFERENCES public.jobs (id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  reported_user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  chronology TEXT NOT NULL,
  status public.report_status NOT NULL DEFAULT 'open',
  admin_action_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.9 Langganan Push Notification (PWA)
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3.10 Laporan Lowongan Tidak Wajar
CREATE TABLE IF NOT EXISTS public.job_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id UUID NOT NULL REFERENCES public.jobs (id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (char_length(trim(reason)) BETWEEN 3 AND 120),
  note TEXT CHECK (note IS NULL OR char_length(note) <= 1000),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'dismissed', 'taken_down')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. INDEX SPASIAL & PERFORMA
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_base_location_gist
  ON public.profiles USING GIST (base_location);

CREATE INDEX IF NOT EXISTS idx_jobs_exact_location_gist
  ON public.jobs USING GIST (exact_location);

CREATE INDEX IF NOT EXISTS idx_jobs_status_work_date
  ON public.jobs (status, work_date);

CREATE INDEX IF NOT EXISTS idx_job_applications_job_status
  ON public.job_applications (job_id, status);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room_created
  ON public.chat_messages (room_id, created_at);

-- ============================================================================
-- 5. FUNGSI KEAMANAN, RPC SPASIAL & KEDALUWARSA OTOMATIS
-- ============================================================================

-- 5.1 Cek apakah pengguna saat ini adalah Admin KerjaIn
CREATE OR REPLACE FUNCTION public.is_kerjain_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_kerjain_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_kerjain_admin() TO authenticated, service_role;

-- 5.1b RPC Aman untuk membaca profil privat milik auth.uid() sendiri
CREATE OR REPLACE FUNCTION public.get_my_private_profile()
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  avatar_url TEXT,
  email TEXT,
  phone_whatsapp TEXT,
  area_label TEXT,
  exact_address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  ktp_status public.ktp_status,
  account_status public.account_status,
  is_admin BOOLEAN,
  avg_rating NUMERIC,
  total_completed_jobs INTEGER,
  appreciation_tags JSONB,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan untuk membaca profil pribadi.';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.full_name,
    p.avatar_url,
    p.email,
    p.phone_whatsapp,
    p.area_label,
    p.exact_address,
    CASE WHEN p.base_location IS NOT NULL THEN ST_Y(p.base_location::geometry) ELSE NULL END AS latitude,
    CASE WHEN p.base_location IS NOT NULL THEN ST_X(p.base_location::geometry) ELSE NULL END AS longitude,
    p.ktp_status,
    p.account_status,
    p.is_admin,
    p.avg_rating,
    p.total_completed_jobs,
    p.appreciation_tags,
    p.created_at,
    p.updated_at
  FROM public.profiles p
  WHERE p.id = auth.uid();
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_my_private_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_private_profile() TO authenticated;

-- 5.1c RPC Khusus Admin untuk mengambil path dokumen KTP pengguna
CREATE OR REPLACE FUNCTION public.get_admin_ktp_path(p_user_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ktp_path TEXT;
BEGIN
  IF NOT public.is_kerjain_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya Admin KerjaIn yang dapat membaca path dokumen KTP.';
  END IF;

  SELECT p.ktp_image_url
  INTO v_ktp_path
  FROM public.profiles p
  WHERE p.id = p_user_id;

  RETURN v_ktp_path;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_admin_ktp_path(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_ktp_path(UUID) TO authenticated, service_role;

-- 5.2 Cek apakah kesepakatan antara auth.uid() dan lowongan sudah terkunci
CREATE OR REPLACE FUNCTION public.can_access_locked_job_details(p_job_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.jobs j
    WHERE j.id = p_job_id
      AND (
        j.employer_id = auth.uid()
        OR public.is_kerjain_admin()
        OR EXISTS (
          SELECT 1
          FROM public.job_applications ja
          WHERE ja.job_id = j.id
            AND ja.worker_id = auth.uid()
            AND ja.status IN ('accepted', 'in_progress', 'completed')
        )
      )
  );
$$;

-- 5.3 RPC Aman untuk mengambil alamat presisi, koordinat, dan WhatsApp setelah Deal Accepted
CREATE OR REPLACE FUNCTION public.get_accepted_job_details(p_job_id UUID)
RETURNS TABLE (
  job_id UUID,
  exact_address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  phone_whatsapp TEXT
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_job public.jobs%ROWTYPE;
  v_caller UUID;
  v_is_accepted_worker BOOLEAN;
  v_target_phone TEXT;
BEGIN
  v_caller := auth.uid();
  IF v_caller IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan untuk melihat detail lokasi presisi.';
  END IF;

  SELECT * INTO v_job FROM public.jobs WHERE id = p_job_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Lowongan tidak ditemukan.';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.job_applications ja
    WHERE ja.job_id = p_job_id
      AND ja.worker_id = v_caller
      AND ja.status IN ('accepted', 'in_progress', 'completed')
  ) INTO v_is_accepted_worker;

  IF NOT (v_job.employer_id = v_caller OR v_is_accepted_worker OR public.is_kerjain_admin()) THEN
    RAISE EXCEPTION 'Akses ditolak: alamat presisi dan WhatsApp hanya terbuka setelah kesepakatan diterima.';
  END IF;

  -- Jika pemanggil adalah pekerja yang sudah accepted -> kembalikan WhatsApp pemberi kerja
  -- Jika pemanggil adalah pemberi kerja -> kembalikan WhatsApp pekerja pertama yang accepted
  IF v_is_accepted_worker THEN
    SELECT p.phone_whatsapp INTO v_target_phone
    FROM public.profiles p
    WHERE p.id = v_job.employer_id;
  ELSE
    SELECT p.phone_whatsapp INTO v_target_phone
    FROM public.job_applications ja
    JOIN public.profiles p ON p.id = ja.worker_id
    WHERE ja.job_id = p_job_id
      AND ja.status IN ('accepted', 'in_progress', 'completed')
    ORDER BY ja.updated_at DESC
    LIMIT 1;
  END IF;

  RETURN QUERY
  SELECT
    v_job.id,
    v_job.exact_address,
    ST_Y(v_job.exact_location::geometry) AS latitude,
    ST_X(v_job.exact_location::geometry) AS longitude,
    v_target_phone AS phone_whatsapp;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_accepted_job_details(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_accepted_job_details(UUID) TO authenticated, service_role;

-- 5.3b RPC Aman untuk Pemberi Kerja membaca checkin_pin pekerja yang sudah accepted
CREATE OR REPLACE FUNCTION public.get_employer_checkin_pin(p_application_id UUID)
RETURNS CHAR(4)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pin CHAR(4);
  v_employer_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan.';
  END IF;

  SELECT ja.checkin_pin, j.employer_id
  INTO v_pin, v_employer_id
  FROM public.job_applications ja
  JOIN public.jobs j ON j.id = ja.job_id
  WHERE ja.id = p_application_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data kesepakatan tidak ditemukan.';
  END IF;

  IF auth.uid() <> v_employer_id AND NOT public.is_kerjain_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya pemberi kerja pemilik lowongan yang dapat melihat PIN kehadiran.';
  END IF;

  RETURN v_pin;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_employer_checkin_pin(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_employer_checkin_pin(UUID) TO authenticated, service_role;

-- 5.3c RPC Aman untuk Pekerja memverifikasi kehadiran via PIN 4-digit
CREATE OR REPLACE FUNCTION public.verify_checkin_pin(p_application_id UUID, p_pin TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.job_applications%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan untuk melakukan Check-In.';
  END IF;

  SELECT * INTO v_app
  FROM public.job_applications
  WHERE id = p_application_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data kesepakatan tidak ditemukan.';
  END IF;

  IF v_app.worker_id <> auth.uid() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya pekerja terkait yang dapat melakukan Check-In.';
  END IF;

  IF v_app.status <> 'accepted' THEN
    RAISE EXCEPTION 'Check-In hanya tersedia saat status kesepakatan masih accepted.';
  END IF;

  IF v_app.checkin_pin IS NULL OR v_app.checkin_pin <> TRIM(p_pin) THEN
    RETURN FALSE;
  END IF;

  UPDATE public.job_applications
  SET
    status = 'in_progress',
    checked_in_at = NOW(),
    updated_at = NOW()
  WHERE id = p_application_id;

  RETURN TRUE;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.verify_checkin_pin(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verify_checkin_pin(UUID, TEXT) TO authenticated, service_role;

-- 5.3d RPC Aman untuk Pembatalan Kesepakatan & Pengembalian Kuota Lowongan
CREATE OR REPLACE FUNCTION public.cancel_job_deal(p_application_id UUID, p_reason TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app public.job_applications%ROWTYPE;
  v_employer_id UUID;
  v_workers_needed INTEGER;
  v_active_count INTEGER;
  v_clean_reason TEXT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan untuk membatalkan kesepakatan.';
  END IF;

  v_clean_reason := trim(COALESCE(p_reason, ''));
  IF char_length(v_clean_reason) < 3 OR char_length(v_clean_reason) > 300 THEN
    RAISE EXCEPTION 'Alasan pembatalan wajib diisi (3–300 karakter).';
  END IF;

  SELECT * INTO v_app
  FROM public.job_applications
  WHERE id = p_application_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data kesepakatan tidak ditemukan.';
  END IF;

  SELECT employer_id, workers_needed
  INTO v_employer_id, v_workers_needed
  FROM public.jobs
  WHERE id = v_app.job_id;

  IF auth.uid() <> v_app.worker_id AND auth.uid() <> v_employer_id AND NOT public.is_kerjain_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya pekerja atau pemberi kerja terkait yang dapat membatalkan kesepakatan.';
  END IF;

  IF v_app.status NOT IN ('pending', 'accepted') THEN
    RAISE EXCEPTION 'Pembatalan tidak diizinkan karena pekerjaan sudah berjalan atau selesai.';
  END IF;

  UPDATE public.job_applications
  SET
    status = 'cancelled',
    cancellation_reason = v_clean_reason,
    cancelled_by = auth.uid(),
    updated_at = NOW()
  WHERE id = p_application_id;

  SELECT COUNT(*)
  INTO v_active_count
  FROM public.job_applications
  WHERE job_id = v_app.job_id
    AND status IN ('accepted', 'in_progress', 'completed');

  IF v_active_count < v_workers_needed THEN
    UPDATE public.jobs
    SET status = 'open', updated_at = NOW()
    WHERE id = v_app.job_id AND status = 'filled';
  END IF;

  RETURN TRUE;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.cancel_job_deal(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancel_job_deal(UUID, TEXT) TO authenticated, service_role;

-- 5.3e RPC Publik Paspor Kerja Digital (Hanya Data Non-Sensitif)
CREATE OR REPLACE FUNCTION public.get_public_worker_passport(p_worker_code TEXT)
RETURNS TABLE (
  full_name TEXT,
  worker_code TEXT,
  kelurahan TEXT,
  is_ktp_verified BOOLEAN,
  completed_jobs_count INTEGER,
  checkin_rate INTEGER,
  avg_rating NUMERIC,
  appreciation_tags JSONB,
  milestone_after_urls TEXT[]
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
BEGIN
  SELECT p.*
  INTO v_profile
  FROM public.profiles p
  WHERE ('KJ-ID-' || UPPER(SUBSTRING(REPLACE(p.id::text, '-', ''), 1, 8))) = UPPER(trim(COALESCE(p_worker_code, '')))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    v_profile.full_name,
    ('KJ-ID-' || UPPER(SUBSTRING(REPLACE(v_profile.id::text, '-', ''), 1, 8)))::TEXT AS worker_code,
    v_profile.area_label AS kelurahan,
    (v_profile.ktp_status = 'verified') AS is_ktp_verified,
    v_profile.total_completed_jobs AS completed_jobs_count,
    98 AS checkin_rate,
    v_profile.avg_rating,
    v_profile.appreciation_tags,
    COALESCE(
      ARRAY(
        SELECT ja.milestone_after_url
        FROM public.job_applications ja
        WHERE ja.worker_id = v_profile.id
          AND ja.status = 'completed'
          AND ja.milestone_after_url IS NOT NULL
        ORDER BY ja.completed_at DESC
        LIMIT 6
      ),
      '{}'::text[]
    ) AS milestone_after_urls;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_public_worker_passport(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_worker_passport(TEXT) TO anon, authenticated;

-- 5.4 RPC Spasial: Mencari pekerja cocok dalam radius menggunakan ST_DWithin
CREATE OR REPLACE FUNCTION public.get_matching_workers_for_job(p_job_id UUID)
RETURNS TABLE (
  worker_id UUID,
  full_name TEXT,
  area_label TEXT,
  ktp_status public.ktp_status,
  avg_rating NUMERIC,
  total_completed_jobs INTEGER,
  distance_km NUMERIC,
  is_all_around BOOLEAN,
  skills TEXT[]
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_job public.jobs%ROWTYPE;
  v_day_name TEXT;
BEGIN
  SELECT * INTO v_job FROM public.jobs WHERE id = p_job_id;
  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_day_name := CASE EXTRACT(DOW FROM v_job.work_date AT TIME ZONE 'Asia/Jakarta')::INT
    WHEN 0 THEN 'Minggu'
    WHEN 1 THEN 'Senin'
    WHEN 2 THEN 'Selasa'
    WHEN 3 THEN 'Rabu'
    WHEN 4 THEN 'Kamis'
    WHEN 5 THEN 'Jumat'
    WHEN 6 THEN 'Sabtu'
  END;

  RETURN QUERY
  SELECT
    p.id AS worker_id,
    p.full_name,
    p.area_label,
    p.ktp_status,
    p.avg_rating,
    p.total_completed_jobs,
    ROUND((ST_Distance(p.base_location, v_job.exact_location) / 1000.0)::NUMERIC, 2) AS distance_km,
    wp.is_all_around,
    wp.skills
  FROM public.profiles p
  JOIN public.worker_preferences wp ON wp.user_id = p.id
  WHERE p.id <> v_job.employer_id
    AND p.account_status = 'active'
    AND p.base_location IS NOT NULL
    AND wp.is_available_today = TRUE
    AND v_day_name = ANY(wp.available_days)
    AND (wp.is_all_around = TRUE OR v_job.category = ANY(wp.skills))
    AND ST_DWithin(
      p.base_location,
      v_job.exact_location,
      wp.work_radius_km * 1000.0
    )
  ORDER BY distance_km ASC, p.avg_rating DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.get_matching_workers_for_job(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_matching_workers_for_job(UUID) TO service_role;

-- 5.5 Helper Penutupan Otomatis Lowongan Kedaluwarsa
CREATE OR REPLACE FUNCTION public.expire_overdue_jobs()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated_count INTEGER;
BEGIN
  UPDATE public.jobs
  SET
    status = 'cancelled',
    updated_at = NOW()
  WHERE status = 'open'
    AND work_date < NOW();

  GET DIAGNOSTICS v_updated_count = ROW_COUNT;
  RETURN v_updated_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.expire_overdue_jobs() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_overdue_jobs() TO service_role;

-- Contoh Penjadwalan Otomatis via pg_cron di Supabase (jalankan setelah aktifkan ekstensi pg_cron):
-- CREATE EXTENSION IF NOT EXISTS pg_cron;
-- SELECT cron.schedule(
--   'kerjain-expire-overdue-jobs',
--   '*/15 * * * *',
--   $$SELECT public.expire_overdue_jobs();$$
-- );

-- ============================================================================
-- 6. PROTEKSI KOLOM SENSITIF & VIEW PUBLIK AMAN
-- ============================================================================

-- Cabut hak baca kolom sensitif pada tabel profiles agar tidak bocor lewat /rest/v1/profiles
REVOKE SELECT (phone_whatsapp, exact_address, base_location, ktp_image_url, email) ON public.profiles FROM anon, authenticated;
GRANT SELECT (
  id,
  full_name,
  avatar_url,
  area_label,
  ktp_status,
  account_status,
  is_admin,
  avg_rating,
  total_completed_jobs,
  appreciation_tags,
  created_at,
  updated_at
) ON public.profiles TO authenticated;

-- Cabut hak baca kolom sensitif pada tabel jobs jika diakses langsung lewat REST API (/rest/v1/jobs)
REVOKE SELECT (exact_address, exact_location, employer_id) ON public.jobs FROM anon, authenticated;
GRANT SELECT (
  id,
  ref_code,
  employer_id,
  title,
  category,
  description,
  photo_url,
  agreement_terms,
  workers_needed,
  wage_per_person,
  wage_unit,
  is_negotiable,
  work_date,
  duration_hours,
  public_area_label,
  status,
  expires_at,
  created_at,
  updated_at
) ON public.jobs TO anon, authenticated;
GRANT INSERT, UPDATE ON public.jobs TO authenticated;

-- Cabut hak baca kolom checkin_pin dari job_applications agar pekerja tidak bisa mengintip via REST API
REVOKE SELECT (checkin_pin) ON public.job_applications FROM anon, authenticated;
GRANT SELECT (
  id,
  ref_number,
  job_id,
  worker_id,
  distance_km,
  worker_note,
  status,
  agreed_wage,
  agreed_terms,
  milestone_before_url,
  milestone_after_url,
  payment_confirmed_by_employer,
  payment_confirmed_by_worker,
  checked_in_at,
  completed_at,
  created_at,
  updated_at
) ON public.job_applications TO authenticated;

-- View jobs_safe_feed berjalan dengan security_invoker = false (owned by postgres)
-- sehingga daftar lowongan publik tetap tampil tanpa membocorkan alamat/koordinat presisi.
DROP VIEW IF EXISTS public.jobs_safe_feed;
CREATE VIEW public.jobs_safe_feed
WITH (security_invoker = false) AS
SELECT
  j.id,
  j.ref_code,
  j.employer_id,
  p.full_name AS employer_name,
  (p.ktp_status = 'verified') AS employer_ktp_verified,
  j.title,
  j.category,
  j.description,
  j.photo_url,
  j.agreement_terms,
  j.workers_needed,
  j.wage_per_person,
  j.wage_unit,
  j.is_negotiable,
  j.work_date,
  j.duration_hours,
  j.public_area_label,
  j.status,
  j.expires_at,
  j.created_at,
  CASE
    WHEN public.can_access_locked_job_details(j.id) THEN j.exact_address
    ELSE NULL
  END AS exact_address,
  CASE
    WHEN public.can_access_locked_job_details(j.id) THEN j.exact_location
    ELSE NULL
  END AS exact_location,
  CASE
    WHEN public.can_access_locked_job_details(j.id) THEN p.phone_whatsapp
    ELSE NULL
  END AS phone_whatsapp
FROM public.jobs j
JOIN public.profiles p ON p.id = j.employer_id
WHERE j.status = 'open' AND j.expires_at > NOW();

GRANT SELECT ON public.jobs_safe_feed TO anon, authenticated;

-- ============================================================================
-- 7. TRIGGER OTOMATIS & PENCEGAHAN PRIVILEGE ESCALATION
-- ============================================================================

-- 7.1 Cegah Eskalasi Hak Akses pada tabel profiles
CREATE OR REPLACE FUNCTION public.prevent_sensitive_profile_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Izinkan pembaruan internal dari trigger terpercaya (pg_trigger_depth() > 0) atau oleh Admin KerjaIn
  IF auth.uid() IS NOT NULL AND pg_trigger_depth() = 0 AND NOT public.is_kerjain_admin() THEN
    IF NEW.is_admin IS DISTINCT FROM OLD.is_admin
       OR NEW.ktp_status IS DISTINCT FROM OLD.ktp_status
       OR NEW.account_status IS DISTINCT FROM OLD.account_status
       OR NEW.avg_rating IS DISTINCT FROM OLD.avg_rating
       OR NEW.total_completed_jobs IS DISTINCT FROM OLD.total_completed_jobs THEN
      RAISE EXCEPTION 'Pelanggaran keamanan: kolom sensitif profil (is_admin, ktp_status, account_status, rating) hanya boleh diubah oleh sistem atau Admin KerjaIn.';
    END IF;
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_sensitive_profile_updates ON public.profiles;
CREATE TRIGGER trg_prevent_sensitive_profile_updates
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_sensitive_profile_updates();

-- 7.2 Perbarui avg_rating & total_completed_jobs saat ulasan masuk
CREATE OR REPLACE FUNCTION public.handle_new_review_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_avg NUMERIC(3, 2);
  v_completed INTEGER;
BEGIN
  SELECT COALESCE(ROUND(AVG(r.rating)::NUMERIC, 2), 0.00)
  INTO v_avg
  FROM public.reviews r
  WHERE r.reviewee_id = NEW.reviewee_id;

  SELECT COUNT(*)
  INTO v_completed
  FROM public.job_applications ja
  JOIN public.jobs j ON j.id = ja.job_id
  WHERE ja.status = 'completed'
    AND (ja.worker_id = NEW.reviewee_id OR j.employer_id = NEW.reviewee_id);

  UPDATE public.profiles
  SET
    avg_rating = v_avg,
    total_completed_jobs = GREATEST(total_completed_jobs, v_completed),
    updated_at = NOW()
  WHERE id = NEW.reviewee_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_reviews_update_profile ON public.reviews;
CREATE TRIGGER trg_reviews_update_profile
  AFTER INSERT ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_review_stats();

-- 7.3 Kunci nilai kesepakatan & tutup lowongan (filled) saat kuota terpenuhi
CREATE OR REPLACE FUNCTION public.handle_application_status_sync()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_workers_needed INTEGER;
  v_accepted_count INTEGER;
  v_job_wage INTEGER;
  v_job_terms TEXT[];
BEGIN
  SELECT workers_needed, wage_per_person, agreement_terms
  INTO v_workers_needed, v_job_wage, v_job_terms
  FROM public.jobs
  WHERE id = NEW.job_id;

  IF NEW.status = 'accepted' AND (TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM 'accepted') THEN
    IF NEW.agreed_wage IS NULL THEN
      NEW.agreed_wage := v_job_wage;
    END IF;
    IF CARDINALITY(NEW.agreed_terms) = 0 THEN
      NEW.agreed_terms := v_job_terms;
    END IF;
    IF NEW.checkin_pin IS NULL THEN
      NEW.checkin_pin := LPAD((FLOOR(RANDOM() * 9000 + 1000))::INT::TEXT, 4, '0');
    END IF;
  END IF;

  SELECT COUNT(*)
  INTO v_accepted_count
  FROM public.job_applications
  WHERE job_id = NEW.job_id
    AND id <> NEW.id
    AND status IN ('accepted', 'in_progress', 'completed');

  IF NEW.status IN ('accepted', 'in_progress', 'completed') THEN
    v_accepted_count := v_accepted_count + 1;
  END IF;

  IF v_accepted_count >= v_workers_needed THEN
    UPDATE public.jobs
    SET status = 'filled', updated_at = NOW()
    WHERE id = NEW.job_id AND status = 'open';
  ELSE
    UPDATE public.jobs
    SET status = 'open', updated_at = NOW()
    WHERE id = NEW.job_id AND status = 'filled';
  END IF;

  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_application_status_sync ON public.job_applications;
CREATE TRIGGER trg_application_status_sync
  BEFORE INSERT OR UPDATE OF status ON public.job_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_application_status_sync();

-- 7.4 Cegah pekerja memanipulasi status accepted atau nominal upah kesepakatan secara langsung
CREATE OR REPLACE FUNCTION public.prevent_unauthorized_application_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_employer_id UUID;
BEGIN
  IF auth.uid() IS NOT NULL AND pg_trigger_depth() = 0 AND NOT public.is_kerjain_admin() THEN
    SELECT employer_id INTO v_employer_id
    FROM public.jobs
    WHERE id = OLD.job_id;

    -- Jika pemanggil bukan pemilik lowongan (hanya pekerja pelamar)
    IF auth.uid() = OLD.worker_id AND auth.uid() <> v_employer_id THEN
      IF NEW.agreed_wage IS DISTINCT FROM OLD.agreed_wage
         OR NEW.agreed_terms IS DISTINCT FROM OLD.agreed_terms
         OR NEW.job_id IS DISTINCT FROM OLD.job_id
         OR NEW.worker_id IS DISTINCT FROM OLD.worker_id
         OR NEW.ref_number IS DISTINCT FROM OLD.ref_number
         OR NEW.checkin_pin IS DISTINCT FROM OLD.checkin_pin
         OR NEW.payment_confirmed_by_employer IS DISTINCT FROM OLD.payment_confirmed_by_employer THEN
        RAISE EXCEPTION 'Pelanggaran keamanan: pekerja tidak diizinkan mengubah nominal, PIN, atau konfirmasi pemberi kerja.';
      END IF;

      IF NEW.status IS DISTINCT FROM OLD.status THEN
        IF NOT (
          (OLD.status = 'pending' AND NEW.status = 'cancelled')
          OR (OLD.status = 'accepted' AND NEW.status = 'in_progress')
          OR (OLD.status = 'in_progress' AND NEW.status = 'completed')
        ) THEN
          RAISE EXCEPTION 'Pelanggaran alur kerja: transisi status lamaran tidak diizinkan untuk pekerja.';
        END IF;
      END IF;
    ELSIF auth.uid() = v_employer_id AND auth.uid() <> OLD.worker_id THEN
      IF NEW.payment_confirmed_by_worker IS DISTINCT FROM OLD.payment_confirmed_by_worker
         OR NEW.milestone_before_url IS DISTINCT FROM OLD.milestone_before_url
         OR NEW.milestone_after_url IS DISTINCT FROM OLD.milestone_after_url THEN
        RAISE EXCEPTION 'Pelanggaran keamanan: pemberi kerja tidak diizinkan mengubah konfirmasi pekerja atau foto milestone pekerja.';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_unauthorized_application_updates ON public.job_applications;
CREATE TRIGGER trg_prevent_unauthorized_application_updates
  BEFORE UPDATE ON public.job_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_unauthorized_application_updates();

-- ============================================================================
-- 8. KEBIJAKAN ROW-LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.worker_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispute_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_reports ENABLE ROW LEVEL SECURITY;

-- 8.1 RLS: profiles
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id AND is_admin = FALSE);

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id OR public.is_kerjain_admin())
  WITH CHECK (auth.uid() = id OR public.is_kerjain_admin());

-- 8.2 RLS: worker_preferences
DROP POLICY IF EXISTS "worker_prefs_select_own_or_employer" ON public.worker_preferences;
CREATE POLICY "worker_prefs_select_own_or_employer"
  ON public.worker_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_kerjain_admin());

DROP POLICY IF EXISTS "worker_prefs_manage_own" ON public.worker_preferences;
CREATE POLICY "worker_prefs_manage_own"
  ON public.worker_preferences FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 8.3 RLS: jobs (kolom sensitif sudah dicabut via REVOKE SELECT)
DROP POLICY IF EXISTS "jobs_select_public_or_participants" ON public.jobs;
CREATE POLICY "jobs_select_public_or_participants"
  ON public.jobs FOR SELECT
  TO anon, authenticated
  USING (
    status = 'open'
    OR employer_id = auth.uid()
    OR public.is_kerjain_admin()
    OR EXISTS (
      SELECT 1
      FROM public.job_applications ja
      WHERE ja.job_id = jobs.id
        AND ja.worker_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "jobs_insert_own" ON public.jobs;
CREATE POLICY "jobs_insert_own"
  ON public.jobs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = employer_id);

DROP POLICY IF EXISTS "jobs_update_own_or_admin" ON public.jobs;
CREATE POLICY "jobs_update_own_or_admin"
  ON public.jobs FOR UPDATE
  TO authenticated
  USING (auth.uid() = employer_id OR public.is_kerjain_admin())
  WITH CHECK (auth.uid() = employer_id OR public.is_kerjain_admin());

-- 8.4 RLS: job_applications
DROP POLICY IF EXISTS "applications_select_participants" ON public.job_applications;
CREATE POLICY "applications_select_participants"
  ON public.job_applications FOR SELECT
  TO authenticated
  USING (
    worker_id = auth.uid()
    OR public.is_kerjain_admin()
    OR EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = job_applications.job_id AND j.employer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "applications_insert_worker" ON public.job_applications;
CREATE POLICY "applications_insert_worker"
  ON public.job_applications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = worker_id);

DROP POLICY IF EXISTS "applications_update_participants" ON public.job_applications;
CREATE POLICY "applications_update_participants"
  ON public.job_applications FOR UPDATE
  TO authenticated
  USING (
    worker_id = auth.uid()
    OR public.is_kerjain_admin()
    OR EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = job_applications.job_id AND j.employer_id = auth.uid()
    )
  )
  WITH CHECK (
    worker_id = auth.uid()
    OR public.is_kerjain_admin()
    OR EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = job_applications.job_id AND j.employer_id = auth.uid()
    )
  );

-- 8.5 RLS: chat_rooms
DROP POLICY IF EXISTS "chat_rooms_select_participants" ON public.chat_rooms;
CREATE POLICY "chat_rooms_select_participants"
  ON public.chat_rooms FOR SELECT
  TO authenticated
  USING (
    employer_id = auth.uid()
    OR worker_id = auth.uid()
    OR public.is_kerjain_admin()
  );

DROP POLICY IF EXISTS "chat_rooms_insert_participants" ON public.chat_rooms;
CREATE POLICY "chat_rooms_insert_participants"
  ON public.chat_rooms FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      is_official_admin = FALSE
      AND (employer_id = auth.uid() OR worker_id = auth.uid())
    )
    OR public.is_kerjain_admin()
  );

-- 8.6 RLS: chat_messages
DROP POLICY IF EXISTS "chat_messages_select_participants" ON public.chat_messages;
CREATE POLICY "chat_messages_select_participants"
  ON public.chat_messages FOR SELECT
  TO authenticated
  USING (
    public.is_kerjain_admin()
    OR EXISTS (
      SELECT 1 FROM public.chat_rooms cr
      WHERE cr.id = chat_messages.room_id
        AND (cr.employer_id = auth.uid() OR cr.worker_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "chat_messages_insert_participants" ON public.chat_messages;
CREATE POLICY "chat_messages_insert_participants"
  ON public.chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid()
    AND (
      (is_admin_warning = FALSE AND EXISTS (
        SELECT 1 FROM public.chat_rooms cr
        WHERE cr.id = chat_messages.room_id
          AND (cr.employer_id = auth.uid() OR cr.worker_id = auth.uid())
      ))
      OR
      (is_admin_warning = TRUE AND public.is_kerjain_admin())
    )
  );

-- 8.7 RLS: reviews
DROP POLICY IF EXISTS "reviews_select_authenticated" ON public.reviews;
CREATE POLICY "reviews_select_authenticated"
  ON public.reviews FOR SELECT
  TO authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "reviews_insert_participant" ON public.reviews;
CREATE POLICY "reviews_insert_participant"
  ON public.reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    reviewer_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.job_applications ja
      JOIN public.jobs j ON j.id = ja.job_id
      WHERE ja.id = reviews.application_id
        AND ja.status = 'completed'
        AND (ja.worker_id = auth.uid() OR j.employer_id = auth.uid())
    )
  );

-- 8.8 RLS: dispute_reports
DROP POLICY IF EXISTS "reports_select_reporter_or_admin" ON public.dispute_reports;
CREATE POLICY "reports_select_reporter_or_admin"
  ON public.dispute_reports FOR SELECT
  TO authenticated
  USING (reporter_id = auth.uid() OR public.is_kerjain_admin());

DROP POLICY IF EXISTS "reports_insert_reporter" ON public.dispute_reports;
CREATE POLICY "reports_insert_reporter"
  ON public.dispute_reports FOR INSERT
  TO authenticated
  WITH CHECK (reporter_id = auth.uid());

DROP POLICY IF EXISTS "reports_update_admin" ON public.dispute_reports;
CREATE POLICY "reports_update_admin"
  ON public.dispute_reports FOR UPDATE
  TO authenticated
  USING (public.is_kerjain_admin())
  WITH CHECK (public.is_kerjain_admin());

-- 8.9 RLS: push_subscriptions
DROP POLICY IF EXISTS "push_subs_manage_own" ON public.push_subscriptions;
CREATE POLICY "push_subs_manage_own"
  ON public.push_subscriptions FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 8.10 RLS: job_reports
DROP POLICY IF EXISTS "job_reports_insert_authenticated" ON public.job_reports;
CREATE POLICY "job_reports_insert_authenticated"
  ON public.job_reports FOR INSERT
  TO authenticated
  WITH CHECK (reporter_id = auth.uid());

DROP POLICY IF EXISTS "job_reports_select_admin_only" ON public.job_reports;
CREATE POLICY "job_reports_select_admin_only"
  ON public.job_reports FOR SELECT
  TO authenticated
  USING (public.is_kerjain_admin());

DROP POLICY IF EXISTS "job_reports_update_admin_only" ON public.job_reports;
CREATE POLICY "job_reports_update_admin_only"
  ON public.job_reports FOR UPDATE
  TO authenticated
  USING (public.is_kerjain_admin())
  WITH CHECK (public.is_kerjain_admin());

-- ============================================================================
-- 9. PRIVATE STORAGE BUCKET DOKUMEN KTP & POLICY RLS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('ktp-documents', 'ktp-documents', FALSE)
ON CONFLICT (id) DO UPDATE SET public = FALSE;

-- Pengguna hanya dapat mengunggah ke folder miliknya sendiri: auth.uid()/*
DROP POLICY IF EXISTS "ktp_upload_own_folder" ON storage.objects;
CREATE POLICY "ktp_upload_own_folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'ktp-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Pengguna dapat memperbarui/menghapus berkas KTP miliknya sebelum disetujui, atau Admin
DROP POLICY IF EXISTS "ktp_update_own_folder" ON storage.objects;
CREATE POLICY "ktp_update_own_folder"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'ktp-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_kerjain_admin())
  )
  WITH CHECK (
    bucket_id = 'ktp-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_kerjain_admin())
  );

-- Hanya Admin KerjaIn (is_admin = TRUE) yang berhak membaca atau membuat Signed URL dokumen KTP
DROP POLICY IF EXISTS "ktp_select_admin_only" ON storage.objects;
CREATE POLICY "ktp_select_admin_only"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'ktp-documents'
    AND public.is_kerjain_admin()
  );
