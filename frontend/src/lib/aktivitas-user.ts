import type {
  AksiLogUser,
  DataLogAktivitasUser,
  ItemRiwayatLogUser,
  ItemStatusUserAdmin,
  Pengguna,
  Peran,
  StatusKehadiranUser,
} from "@/types/database";

/** Batas waktu dianggap "Sedang aktif" dari heartbeat web terakhir (3 menit). */
export const BATAS_AKTIF_MENIT = 3;

/** Batas waktu dianggap "Baru login" (24 jam). */
export const BATAS_BARU_LOGIN_JAM = 24;

export const LABEL_KEHADIRAN_USER: Record<StatusKehadiranUser, string> = {
  sedang_aktif: "Sedang aktif",
  baru_login: "Baru login",
  sudah_keluar: "Sudah keluar",
  offline: "Offline",
  belum_pernah: "Belum pernah login",
};

export const LABEL_AKSI_USER: Record<AksiLogUser, string> = {
  login: "Masuk",
  daftar: "Daftar",
  logout: "Keluar",
};

/** Ringkas User-Agent HTTP menjadi label singkat yang mudah dibaca admin (mis. "Chrome · Windows"). */
export function ringkasPerangkat(userAgent: string | null | undefined): string | null {
  const ua = (userAgent ?? "").trim();
  if (!ua) return null;

  let browser = "Browser lain";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\/|CriOS\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\/|FxiOS\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\/|Chromium\//i.test(ua)) browser = "Safari";

  let os = "Perangkat";
  if (/iPhone/i.test(ua)) os = "iPhone";
  else if (/iPad/i.test(ua)) os = "iPad";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  return `${browser} · ${os}`;
}

export function formatRelatifSingkat(iso: string | null | undefined, sekarang = new Date()): string {
  if (!iso) return "Belum ada";
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return "Belum ada";
  const selisihDetik = Math.max(0, Math.floor((sekarang.getTime() - ts) / 1000));
  if (selisihDetik < 60) return "Baru saja";
  const menit = Math.floor(selisihDetik / 60);
  if (menit < 60) return `${menit} menit lalu`;
  const jam = Math.floor(menit / 60);
  if (jam < 24) return `${jam} jam lalu`;
  const hari = Math.floor(jam / 24);
  if (hari < 30) return `${hari} hari lalu`;
  const bulan = Math.floor(hari / 30);
  return `${bulan} bulan lalu`;
}

export function tentukanStatusKehadiran(input: {
  sekarang: Date;
  terakhirLogin: string | null;
  terakhirAktif: string | null;
  terakhirLogout: string | null;
  sesiAuthAktif?: number;
}): StatusKehadiranUser {
  const waktu = (iso: string | null) => {
    if (!iso) return null;
    const ms = new Date(iso).getTime();
    return Number.isFinite(ms) ? ms : null;
  };

  const loginMs = waktu(input.terakhirLogin);
  const aktifMs = waktu(input.terakhirAktif);
  const logoutMs = waktu(input.terakhirLogout);
  const sekarangMs = input.sekarang.getTime();

  if (loginMs === null && aktifMs === null && logoutMs === null) {
    return "belum_pernah";
  }

  const sudahLogout =
    logoutMs !== null &&
    (aktifMs === null || logoutMs >= aktifMs) &&
    (loginMs === null || logoutMs >= loginMs);

  const batasAktifMs = BATAS_AKTIF_MENIT * 60_000;
  const batasBaruLoginMs = BATAS_BARU_LOGIN_JAM * 3_600_000;

  if (!sudahLogout && aktifMs !== null && sekarangMs - aktifMs <= batasAktifMs) {
    return "sedang_aktif";
  }
  if (sudahLogout) return "sudah_keluar";

  const terbaruMs = Math.max(aktifMs ?? 0, loginMs ?? 0);
  if (sekarangMs - terbaruMs <= batasBaruLoginMs) {
    return "baru_login";
  }
  return "offline";
}

const URUTAN_KEHADIRAN: Record<StatusKehadiranUser, number> = {
  sedang_aktif: 0,
  baru_login: 1,
  sudah_keluar: 2,
  offline: 3,
  belum_pernah: 4,
};

export interface CatatanAktivitasStore {
  terakhir_login_pada: string | null;
  terakhir_aktif_pada: string | null;
  terakhir_logout_pada: string | null;
  perangkat_terakhir: string | null;
}

export function hitungLogAktivitasMock(input: {
  sekarang: Date;
  pengguna: Pengguna[];
  emailByUserId: Record<string, string>;
  aktivitasByUserId: Record<string, CatatanAktivitasStore>;
  riwayat: {
    id: string;
    pengguna_id: string;
    aksi: AksiLogUser;
    perangkat: string | null;
    sumber: string;
    dibuat_pada: string;
  }[];
  batas?: number;
}): DataLogAktivitasUser {
  const penggunaMap = new Map(input.pengguna.map((p) => [p.id, p]));
  const batas = Math.min(Math.max(input.batas ?? 60, 10), 200);

  const daftarUser: ItemStatusUserAdmin[] = input.pengguna.map((p) => {
    const akt = input.aktivitasByUserId[p.id];
    const login = akt?.terakhir_login_pada ?? null;
    const aktif = akt?.terakhir_aktif_pada ?? login;
    const logout = akt?.terakhir_logout_pada ?? null;
    const statusKehadiran = tentukanStatusKehadiran({
      sekarang: input.sekarang,
      terakhirLogin: login,
      terakhirAktif: aktif,
      terakhirLogout: logout,
      sesiAuthAktif: 0,
    });
    const sesiAuthAktif = statusKehadiran === "sedang_aktif" || statusKehadiran === "baru_login" ? 1 : 0;

    return {
      id: p.id,
      nama: p.nama,
      email: input.emailByUserId[p.id] ?? null,
      peran: p.peran,
      status_akun: p.status,
      status_kehadiran: statusKehadiran,
      terakhir_login_pada: login,
      terakhir_aktif_pada: aktif,
      terakhir_logout_pada: logout,
      perangkat_terakhir: akt?.perangkat_terakhir ?? null,
      sesi_auth_aktif: sesiAuthAktif,
      dibuat_pada: p.dibuat_pada,
    };
  });

  daftarUser.sort((a, b) => {
    const diffStatus = URUTAN_KEHADIRAN[a.status_kehadiran] - URUTAN_KEHADIRAN[b.status_kehadiran];
    if (diffStatus !== 0) return diffStatus;
    const ta = a.terakhir_aktif_pada ?? a.terakhir_login_pada ?? a.terakhir_logout_pada ?? a.dibuat_pada;
    const tb = b.terakhir_aktif_pada ?? b.terakhir_login_pada ?? b.terakhir_logout_pada ?? b.dibuat_pada;
    return tb.localeCompare(ta);
  });

  const riwayatLog: ItemRiwayatLogUser[] = [...input.riwayat]
    .sort((a, b) => b.dibuat_pada.localeCompare(a.dibuat_pada))
    .slice(0, batas)
    .map((l) => {
      const p = penggunaMap.get(l.pengguna_id);
      return {
        id: l.id,
        pengguna_id: l.pengguna_id,
        nama: p?.nama ?? "Pengguna",
        email: input.emailByUserId[l.pengguna_id] ?? null,
        peran: (p?.peran ?? "orang_tua") as Peran,
        aksi: l.aksi,
        perangkat: l.perangkat,
        sumber: l.sumber,
        dibuat_pada: l.dibuat_pada,
      };
    });

  return {
    ringkasan: {
      total_user: daftarUser.length,
      sedang_aktif: daftarUser.filter((u) => u.status_kehadiran === "sedang_aktif").length,
      baru_login_24j: daftarUser.filter(
        (u) => u.status_kehadiran === "sedang_aktif" || u.status_kehadiran === "baru_login",
      ).length,
      belum_pernah_login: daftarUser.filter((u) => u.status_kehadiran === "belum_pernah").length,
      total_event_log: input.riwayat.length,
    },
    daftar_user: daftarUser,
    riwayat_log: riwayatLog,
  };
}

export interface HasilHalaman<T> {
  items: T[];
  halaman: number;
  totalHalaman: number;
  totalItem: number;
  dari: number;
  sampai: number;
}

/** Potong daftar menjadi satu halaman aman lengkap dengan metadata rentang item. */
export function potongHalaman<T>(
  items: readonly T[],
  halaman: number,
  perHalaman: number,
): HasilHalaman<T> {
  const ukuran = Math.max(1, Math.floor(perHalaman || 10));
  const totalItem = items.length;
  const totalHalaman = Math.max(1, Math.ceil(totalItem / ukuran));
  const halamanAman = Math.min(Math.max(1, Math.floor(halaman || 1)), totalHalaman);
  const awal = (halamanAman - 1) * ukuran;
  const potongan = items.slice(awal, awal + ukuran);

  return {
    items: potongan,
    halaman: halamanAman,
    totalHalaman,
    totalItem,
    dari: totalItem === 0 ? 0 : awal + 1,
    sampai: awal + potongan.length,
  };
}

export interface WaktuUtamaKehadiran {
  waktu: string | null;
  label: "Aktif" | "Keluar" | "Masuk" | null;
}

/** Pilih stempel waktu utama yang paling mewakili status kehadiran user saat ini. */
export function waktuUtamaKehadiran(
  u: Pick<
    ItemStatusUserAdmin,
    "status_kehadiran" | "terakhir_aktif_pada" | "terakhir_login_pada" | "terakhir_logout_pada"
  >,
): WaktuUtamaKehadiran {
  if (u.status_kehadiran === "sudah_keluar") {
    const waktu = u.terakhir_logout_pada ?? u.terakhir_aktif_pada ?? u.terakhir_login_pada;
    return { waktu, label: waktu ? "Keluar" : null };
  }
  if (u.status_kehadiran === "sedang_aktif") {
    const waktu = u.terakhir_aktif_pada ?? u.terakhir_login_pada;
    return { waktu, label: waktu ? "Aktif" : null };
  }
  const waktu = u.terakhir_aktif_pada ?? u.terakhir_login_pada ?? u.terakhir_logout_pada;
  return { waktu, label: waktu ? "Masuk" : null };
}
