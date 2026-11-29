-- ============================================================================
-- Migration 20: Sertakan kolom terakhir_aktif_pada di CTE admin_log_aktivitas_user
-- ============================================================================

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
      p.terakhir_aktif_pada,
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
