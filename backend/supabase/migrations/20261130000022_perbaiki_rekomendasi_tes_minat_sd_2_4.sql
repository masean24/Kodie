-- ============================================================================
-- Migration 22: Sinkronkan RPC `hitung_tes_minat` untuk SD kelas 2–4 (BE-1)
-- ============================================================================
-- Sesuai aturan produk terbaru:
-- - TK / SD kelas 1      -> ["Kenal Komputer"]
-- - SD kelas 2–4         -> [] (belum ada paket berbayar; diarahkan ke Kodie Lab mode Blok)
-- - SD kelas 5–6         -> ["Coding Dasar"]
-- - SMP kelas 7–8        -> ["Kelas Reguler Teknologi"]
-- - SMP kelas 9 / SMA    -> ["Simulasi Jurusan IT", "Kelas Reguler Teknologi"]
-- ============================================================================

CREATE OR REPLACE FUNCTION public.hitung_tes_minat(
  p_jawaban jsonb,
  p_siswa_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_soal record;
  v_kode_jawaban text;
  v_opsi jsonb;
  v_soft integer := 0;
  v_jar integer := 0;
  v_iot integer := 0;
  v_ai integer := 0;
  v_total integer := 0;
  v_pct_soft integer := 0;
  v_pct_jar integer := 0;
  v_pct_iot integer := 0;
  v_pct_ai integer := 0;
  v_bidang public.bidang_it;
  v_skor_json jsonb;
  v_jurusan jsonb;
  v_program jsonb := '["Simulasi Jurusan IT", "Kelas Reguler Teknologi"]'::jsonb;
  v_siswa record;
  v_tersimpan boolean := false;
  v_hasil_id uuid := NULL;
BEGIN
  IF p_jawaban IS NULL OR jsonb_typeof(p_jawaban) NOT IN ('object', 'array') THEN
    RAISE EXCEPTION 'VALIDASI_GAGAL';
  END IF;

  FOR v_soal IN
    SELECT sm.id, sm.urutan, sm.opsi
    FROM public.soal_minat sm
    ORDER BY sm.urutan ASC
  LOOP
    v_kode_jawaban := NULL;

    IF jsonb_typeof(p_jawaban) = 'object' THEN
      v_kode_jawaban := COALESCE(
        p_jawaban ->> v_soal.urutan::text,
        p_jawaban ->> v_soal.id::text
      );
    ELSE
      SELECT COALESCE(el->>'kode', el->>'opsi', el->>'jawaban')
      INTO v_kode_jawaban
      FROM jsonb_array_elements(p_jawaban) AS el
      WHERE (el->>'urutan')::integer = v_soal.urutan
         OR (el->>'soal_id') = v_soal.id::text
      LIMIT 1;
    END IF;

    IF NULLIF(btrim(v_kode_jawaban), '') IS NULL THEN
      RAISE EXCEPTION 'VALIDASI_GAGAL';
    END IF;

    v_kode_jawaban := upper(btrim(v_kode_jawaban));

    SELECT opt INTO v_opsi
    FROM jsonb_array_elements(v_soal.opsi) AS opt
    WHERE upper(opt->>'kode') = v_kode_jawaban
    LIMIT 1;

    IF v_opsi IS NULL THEN
      RAISE EXCEPTION 'VALIDASI_GAGAL';
    END IF;

    v_soft := v_soft + COALESCE((v_opsi->>'software')::integer, 0);
    v_jar  := v_jar  + COALESCE((v_opsi->>'jaringan')::integer, 0);
    v_iot  := v_iot  + COALESCE((v_opsi->>'iot')::integer, 0);
    v_ai   := v_ai   + COALESCE((v_opsi->>'ai_data')::integer, 0);
  END LOOP;

  v_total := v_soft + v_jar + v_iot + v_ai;

  IF v_total > 0 THEN
    v_pct_soft := round((v_soft::numeric / v_total) * 100)::integer;
    v_pct_jar  := round((v_jar::numeric  / v_total) * 100)::integer;
    v_pct_iot  := round((v_iot::numeric  / v_total) * 100)::integer;
    v_pct_ai   := round((v_ai::numeric   / v_total) * 100)::integer;
  END IF;

  IF v_soft >= v_jar AND v_soft >= v_iot AND v_soft >= v_ai THEN
    v_bidang := 'software'::public.bidang_it;
    v_jurusan := '["Informatika", "Rekayasa Perangkat Lunak", "Sistem Informasi"]'::jsonb;
  ELSIF v_jar >= v_iot AND v_jar >= v_ai THEN
    v_bidang := 'jaringan'::public.bidang_it;
    v_jurusan := '["Teknik Komputer", "Keamanan Siber"]'::jsonb;
  ELSIF v_iot >= v_ai THEN
    v_bidang := 'iot'::public.bidang_it;
    v_jurusan := '["Teknik Komputer", "Teknik Elektro"]'::jsonb;
  ELSE
    v_bidang := 'ai_data'::public.bidang_it;
    v_jurusan := '["Informatika", "Sains Data"]'::jsonb;
  END IF;

  v_skor_json := jsonb_build_object(
    'software', v_pct_soft,
    'jaringan', v_pct_jar,
    'iot', v_pct_iot,
    'ai_data', v_pct_ai
  );

  IF auth.uid() IS NOT NULL AND p_siswa_id IS NOT NULL THEN
    IF public.peran_saya() NOT IN ('orang_tua'::public.peran_pengguna, 'siswa'::public.peran_pengguna)
       OR NOT public.adalah_siswa_saya(p_siswa_id) THEN
      RAISE EXCEPTION 'TIDAK_BERHAK';
    END IF;

    SELECT s.jenjang, s.kelas INTO v_siswa
    FROM public.siswa s
    WHERE s.id = p_siswa_id;

    IF v_siswa.jenjang = 'TK'::public.jenjang_pendidikan
       OR (v_siswa.jenjang = 'SD'::public.jenjang_pendidikan AND v_siswa.kelas <= 1) THEN
      v_program := '["Kenal Komputer"]'::jsonb;
    ELSIF v_siswa.jenjang = 'SD'::public.jenjang_pendidikan AND v_siswa.kelas >= 5 THEN
      v_program := '["Coding Dasar"]'::jsonb;
    ELSIF v_siswa.jenjang = 'SD'::public.jenjang_pendidikan THEN
      v_program := '[]'::jsonb;
    ELSIF v_siswa.jenjang = 'SMP'::public.jenjang_pendidikan AND v_siswa.kelas IN (7, 8) THEN
      v_program := '["Kelas Reguler Teknologi"]'::jsonb;
    ELSE
      v_program := '["Simulasi Jurusan IT", "Kelas Reguler Teknologi"]'::jsonb;
    END IF;

    INSERT INTO public.hasil_minat (
      siswa_id,
      dikerjakan_oleh,
      jawaban,
      skor,
      bidang_teratas
    )
    VALUES (
      p_siswa_id,
      auth.uid(),
      p_jawaban,
      v_skor_json,
      v_bidang
    )
    RETURNING id INTO v_hasil_id;

    v_tersimpan := true;
  END IF;

  RETURN jsonb_build_object(
    'id', v_hasil_id,
    'tersimpan', v_tersimpan,
    'skor', v_skor_json,
    'skor_mentah', jsonb_build_object(
      'software', v_soft,
      'jaringan', v_jar,
      'iot', v_iot,
      'ai_data', v_ai
    ),
    'bidang_teratas', v_bidang,
    'rekomendasi_jurusan', v_jurusan,
    'rekomendasi_program', v_program
  );
END;
$$;
