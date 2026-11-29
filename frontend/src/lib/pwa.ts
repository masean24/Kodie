/** Event browser Chromium/Android saat aplikasi siap dipasang ke layar utama. */
export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export const KUNCI_TUTUP_BANNER_PWA = "kodie:pwa:tutup-banner:v1";

/**
 * Deteksi perangkat iPhone / iPad / iPod (termasuk iPadOS yang mengirim UA Macintosh + sentuh).
 * Pada iOS, instalasi PWA dilakukan manual melalui menu Bagikan -> Tambah ke Layar Utama.
 */
export function apakahIos(userAgent: string, maxTouchPoints = 0): boolean {
  if (!userAgent) return false;
  if (/iPhone|iPad|iPod/i.test(userAgent)) return true;
  return /Macintosh/i.test(userAgent) && maxTouchPoints > 1;
}

/** Cek apakah aplikasi sedang dibuka dalam mode terpasang (`standalone`). */
export function apakahModeAplikasi(
  matchMediaStandalone?: boolean,
  navigatorStandalone?: boolean,
): boolean {
  return Boolean(matchMediaStandalone || navigatorStandalone);
}

/** Normalisasi jumlah lencana aplikasi menjadi bilangan bulat >= 0. */
export function normalisasiAngkaLencana(jumlah: number): number {
  if (!Number.isFinite(jumlah) || jumlah <= 0) return 0;
  return Math.floor(jumlah);
}

/** Menentukan apakah banner ajakan pasang aplikasi di dashboard boleh ditampilkan. */
export function bolehTampilBannerPwa(opsi: {
  siap: boolean;
  modeAplikasi: boolean;
  ditutup: boolean;
  siapInstallNative: boolean;
  butuhPanduanIos: boolean;
}): boolean {
  if (!opsi.siap || opsi.modeAplikasi || opsi.ditutup) return false;
  return opsi.siapInstallNative || opsi.butuhPanduanIos;
}

type NavigatorLencana = Navigator & {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

/** Sinkronkan jumlah notifikasi belum dibaca ke ikon aplikasi (App Badging API bila didukung). */
export function sinkronkanLencanaAplikasi(jumlah: number): void {
  if (typeof navigator === "undefined") return;
  const nav = navigator as NavigatorLencana;
  const angka = normalisasiAngkaLencana(jumlah);
  try {
    if (angka > 0 && typeof nav.setAppBadge === "function") {
      void nav.setAppBadge(angka).catch(() => {});
    } else if (angka === 0 && typeof nav.clearAppBadge === "function") {
      void nav.clearAppBadge().catch(() => {});
    }
  } catch {
    // Abaikan jika browser/OS membatasi App Badging API.
  }
}

/** Hapus lencana angka di ikon aplikasi (misalnya saat keluar akun). */
export function bersihkanLencanaAplikasi(): void {
  sinkronkanLencanaAplikasi(0);
}
