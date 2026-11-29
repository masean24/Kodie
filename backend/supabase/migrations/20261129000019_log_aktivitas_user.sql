-- ============================================================================
-- Migration 19: Sistem Log Aktivitas & Kehadiran User (Login, Daftar, Logout, Aktif)
-- ============================================================================

-- 1. Kolom ringkasan aktivitas terkini pada public.pengguna
ALTER TABLE public.pengguna
  ADD COLUMN IF NOT EXISTS terakhir_login_pada timestamptz,
  ADD COLUMN IF NOT EXISTS terakhir_aktif_pada timestamptz,
  ADD COLUMN IF NOT EXISTS terakhir_logout_pada timestamptz,
  ADD COLUMN IF NOT EXISTS perangkat_terakhir text;

CREATE INDEX IF NOT EXISTS idx_pengguna_terakhir_aktif
  ON public.pengguna (terakhir_aktif_pada DESC NULLS LAST);

-- 2. Tabel riwayat login / daftar / logout user
CREATE TABLE IF NOT EXISTS public.log_aktivitas_user (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pengguna_id uuid NOT NULL REFERENCES public.pengguna(id) ON DELETE CASCADE,
  aksi text NOT NULL CHECK (aksi IN ('login', 'daftar', 'logout')),
  perangkat text,
  sumber text NOT NULL DEFAULT 'web',
  dibuat_pada timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_log_aktivitas_user_waktu
  ON public.log_aktivitas_user (dibuat_pada DESC);

CREATE INDEX IF NOT EXISTS idx_log_aktivitas_user_pengguna_waktu
  ON public.log_aktivitas_user (pengguna_id, dibuat_pada DESC);

ALTER TABLE public.log_aktivitas_user ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "log_aktivitas_user_select_admin" ON public.log_aktivitas_user;
CREATE POLICY "log_aktivitas_user_select_admin"
  ON public.log_aktivitas_user FOR SELECT
  TO authenticated
  USING (
    public.peran_saya() = 'admin'::public.peran_pengguna
    AND public.status_saya() = 'aktif'::public.status_pengguna
  );

REVOKE ALL ON TABLE public.log_aktivitas_user FROM PUBLIC, anon;
GRANT SELECT ON TABLE public.log_aktivitas_user TO authenticated;

-- 3. Lindungi kolom aktivitas pada pengguna agar tidak bisa dipalsukan lewat UPDATE langsung klien
CREATE OR REPLACE FUNCTION public.jaga_kolom_pengguna()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND public.peran_saya() IS DISTINCT FROM 'admin'::public.peran_pengguna THEN
    IF NEW.peran IS DISTINCT FROM OLD.peran OR NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'TIDAK_BERHAK';
    END IF;
    IF COALESCE(current_setting('kodie.internal_aktivitas', true), '') <> '1' THEN
      IF NEW.terakhir_login_pada IS DISTINCT FROM OLD.terakhir_login_pada
         OR NEW.terakhir_aktif_pada IS DISTINCT FROM OLD.terakhir_aktif_pada
         OR NEW.terakhir_logout_pada IS DISTINCT FROM OLD.terakhir_logout_pada
         OR NEW.perangkat_terakhir IS DISTINCT FROM OLD.perangkat_terakhir THEN
        RAISE EXCEPTION 'TIDAK_BERHAK';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- 4. Backfill data login terakhir dari auth.users agar histori lama langsung terbaca
UPDATE public.pengguna p
SET terakhir_login_pada = COALESCE(p.terakhir_login_pada, au.last_sign_in_at)
FROM auth.users au
WHERE au.id = p.id
  AND au.last_sign_in_at IS NOT NULL;

INSERT INTO public.log_aktivitas_user (pengguna_id, aksi, perangkat, sumber, dibuat_pada)
SELECT
  p.id,
  'login',
  NULL,
  'auth_history',
  au.last_sign_in_at
FROM public.pengguna p
JOIN auth.users au ON au.id = p.id
WHERE au.last_sign_in_at IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM public.log_aktivitas_user l
    WHERE l.pengguna_id = p.id
  );

-- 5. RPC pencatat aktivitas user terautentikasi
CREATE OR REPLACE FUNCTION public.catat_aktivitas_user(
  p_aksi text,
  p_perangkat text DEFAULT NULL,
  p_sumber text DEFAULT 'web'
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_perangkat text;
  v_sumber text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'TIDAK_BERHAK';
  END IF;

  IF p_aksi IS NULL OR p_aksi NOT IN ('login', 'daftar', 'logout', 'aktif') THEN
    RAISE EXCEPTION 'VALIDASI_GAGAL';
  END IF;

  v_perangkat := NULLIF(left(btrim(COALESCE(p_perangkat, '')), 120), '');
  v_sumber := COALESCE(NULLIF(left(btrim(COALESCE(p_sumber, '')), 40), ''), 'web');

  PERFORM set_config('kodie.internal_aktivitas', '1', true);

  IF p_aksi IN ('login', 'daftar') THEN
    UPDATE public.pengguna
    SET
      terakhir_login_pada = now(),
      terakhir_aktif_pada = now(),
      perangkat_terakhir = COALESCE(v_perangkat, perangkat_terakhir)
    WHERE id = v_uid;

    INSERT INTO public.log_aktivitas_user (pengguna_id, aksi, perangkat, sumber)
    VALUES (v_uid, p_aksi, v_perangkat, v_sumber);
  ELSIF p_aksi = 'aktif' THEN
    UPDATE public.pengguna
    SET
      terakhir_aktif_pada = now(),
      perangkat_terakhir = COALESCE(v_perangkat, perangkat_terakhir)
    WHERE id = v_uid
      AND (
        terakhir_aktif_pada IS NULL
        OR terakhir_aktif_pada < now() - interval '30 seconds'
      );
  ELSIF p_aksi = 'logout' THEN
    UPDATE public.pengguna
    SET
      terakhir_logout_pada = now(),
      perangkat_terakhir = COALESCE(v_perangkat, perangkat_terakhir)
    WHERE id = v_uid;

    INSERT INTO public.log_aktivitas_user (pengguna_id, aksi, perangkat, sumber)
    VALUES (v_uid, 'logout', v_perangkat, v_sumber);
  END IF;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.catat_aktivitas_user(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.catat_aktivitas_user(text, text, text) TO authenticated;

-- 6. RPC pembaca log & status kehadiran user khusus Admin aktif
CREATE OR REPLACE FUNCTION public.admin_log_aktivitas_user(p_batas integer DEFAULT 60)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_batas integer := LEAST(GREATEST(COALESCE(p_batas, 60), 10), 200);
  v_daftar_user jsonb := '[]'::jsonb;
  v_riwayat_log jsonb := '[]'::jsonb;
  v_total_user integer := 0;
  v_sedang_aktif integer := 0;
  v_baru_login_24j integer := 0;
  v_belum_pernah integer := 0;
  v_total_event integer := 0;
BEGIN
  IF public.peran_saya() IS DISTINCT FROM 'admin'::public.peran_pengguna
     OR public.status_saya() IS DISTINCT FROM 'aktif'::public.status_pengguna THEN
    RAISE EXCEPTION 'TIDAK_BERHAK';
  END IF;

  WITH user_status AS (
    SELECT
      p.id,
      p.nama,
      au.email,
      p.peran,
      p.status AS status_akun,
      p.dibuat_pada,
      p.perangkat_terakhir,
      p.terakhir_logout_pada,
      COALESCE(GREATEST(p.terakhir_login_pada, au.last_sign_in_at), p.terakhir_login_pada, au.last_sign_in_at) AS login_terakhir,
      COALESCE(
        GREATEST(p.terakhir_aktif_pada, p.terakhir_login_pada, au.last_sign_in_at),
        p.terakhir_aktif_pada,
        p.terakhir_login_pada,
        au.last_sign_in_at
      ) AS aktivitas_terakhir,
      (
        SELECT count(*)::integer
        FROM auth.sessions s
        WHERE s.user_id = p.id
          AND (s.not_after IS NULL OR s.not_after > now())
      ) AS sesi_auth_aktif,
      EXISTS (
        SELECT 1
        FROM auth.sessions s
        WHERE s.user_id = p.id
          AND (s.not_after IS NULL OR s.not_after > now())
          AND s.updated_at >= now() - interval '10 minutes'
      ) AS sesi_auth_baru_disegarkan
    FROM public.pengguna p
    LEFT JOIN auth.users au ON au.id = p.id
  ),
  user_terklasifikasi AS (
    SELECT
      us.*,
      (
        us.terakhir_logout_pada IS NOT NULL
        AND (us.aktivitas_terakhir IS NULL OR us.terakhir_logout_pada >= us.aktivitas_terakhir)
        AND (us.login_terakhir IS NULL OR us.terakhir_logout_pada >= us.login_terakhir)
      ) AS sudah_logout
    FROM user_status us
  ),
  user_final AS (
    SELECT
      ut.*,
      CASE
        WHEN ut.login_terakhir IS NULL AND ut.aktivitas_terakhir IS NULL THEN 'belum_pernah'
        WHEN NOT ut.sudah_logout AND (
          (ut.terakhir_aktif_pada IS NOT NULL AND ut.terakhir_aktif_pada >= now() - interval '10 minutes')
          OR ut.sesi_auth_baru_disegarkan
        ) THEN 'sedang_aktif'
        WHEN NOT ut.sudah_logout
          AND ut.aktivitas_terakhir IS NOT NULL
          AND ut.aktivitas_terakhir >= now() - interval '24 hours' THEN 'baru_login'
        WHEN ut.sudah_logout THEN 'sudah_keluar'
        ELSE 'offline'
      END AS status_kehadiran
    FROM user_terklasifikasi ut
  )
  SELECT
    count(*)::integer,
    count(*) FILTER (WHERE status_kehadiran = 'sedang_aktif')::integer,
    count(*) FILTER (WHERE status_kehadiran IN ('sedang_aktif', 'baru_login'))::integer,
    count(*) FILTER (WHERE status_kehadiran = 'belum_pernah')::integer,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', id,
          'nama', nama,
          'email', email,
          'peran', peran,
          'status_akun', status_akun,
          'status_kehadiran', status_kehadiran,
          'terakhir_login_pada', login_terakhir,
          'terakhir_aktif_pada', aktivitas_terakhir,
          'terakhir_logout_pada', terakhir_logout_pada,
          'perangkat_terakhir', perangkat_terakhir,
          'sesi_auth_aktif', sesi_auth_aktif,
          'dibuat_pada', dibuat_pada
        )
        ORDER BY
          CASE status_kehadiran
            WHEN 'sedang_aktif' THEN 0
            WHEN 'baru_login' THEN 1
            WHEN 'sudah_keluar' THEN 2
            WHEN 'offline' THEN 3
            ELSE 4
          END,
          COALESCE(aktivitas_terakhir, login_terakhir, terakhir_logout_pada, dibuat_pada) DESC
      ),
      '[]'::jsonb
    )
  INTO v_total_user, v_sedang_aktif, v_baru_login_24j, v_belum_pernah, v_daftar_user
  FROM user_final;

  SELECT count(*)::integer INTO v_total_event FROM public.log_aktivitas_user;

  SELECT COALESCE(
    jsonb_agg(t.item ORDER BY t.dibuat_pada DESC),
    '[]'::jsonb
  )
  INTO v_riwayat_log
  FROM (
    SELECT
      l.dibuat_pada,
      jsonb_build_object(
        'id', l.id,
        'pengguna_id', l.pengguna_id,
        'nama', p.nama,
        'email', au.email,
        'peran', p.peran,
        'aksi', l.aksi,
        'perangkat', l.perangkat,
        'sumber', l.sumber,
        'dibuat_pada', l.dibuat_pada
      ) AS item
    FROM public.log_aktivitas_user l
    JOIN public.pengguna p ON p.id = l.pengguna_id
    LEFT JOIN auth.users au ON au.id = l.pengguna_id
    ORDER BY l.dibuat_pada DESC
    LIMIT v_batas
  ) t;

  RETURN jsonb_build_object(
    'ringkasan', jsonb_build_object(
      'total_user', v_total_user,
      'sedang_aktif', v_sedang_aktif,
      'baru_login_24j', v_baru_login_24j,
      'belum_pernah_login', v_belum_pernah,
      'total_event_log', v_total_event
    ),
    'daftar_user', v_daftar_user,
    'riwayat_log', v_riwayat_log
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_log_aktivitas_user(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_log_aktivitas_user(integer) TO authenticated;
