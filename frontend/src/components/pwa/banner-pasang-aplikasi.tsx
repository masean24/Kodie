"use client";

import { useSyncExternalStore } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { Tombol } from "@/components/ui/tombol";
import { KUNCI_TUTUP_BANNER_PWA, bolehTampilBannerPwa } from "@/lib/pwa";
import { usePwa } from "./penyedia-pwa";

const EVENT_TUTUP = "kodie:pwa:tutup-ubah";

function langgananTutup(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const dariTabLain = (e: StorageEvent) => {
    if (e.key === KUNCI_TUTUP_BANNER_PWA) callback();
  };
  window.addEventListener("storage", dariTabLain);
  window.addEventListener(EVENT_TUTUP, callback);
  return () => {
    window.removeEventListener("storage", dariTabLain);
    window.removeEventListener(EVENT_TUTUP, callback);
  };
}

function bacaTutup(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(KUNCI_TUTUP_BANNER_PWA) === "1";
  } catch {
    return false;
  }
}

/**
 * Banner ringkas yang dapat ditutup di halaman utama dashboard (Ortu, Siswa, Pengajar, Admin).
 * Hanya tampil saat dibuka dari browser biasa yang mendukung instalasi / iOS, dan otomatis hilang
 * saat dibuka di mode aplikasi (`standalone`) atau setelah ditutup pengguna.
 */
export function BannerPasangAplikasi({ peranLabel }: { peranLabel?: string }) {
  const { siap, modeAplikasi, siapInstallNative, butuhPanduanIos, pasangAplikasi } = usePwa();
  const ditutup = useSyncExternalStore(langgananTutup, bacaTutup, () => true);

  if (
    !bolehTampilBannerPwa({
      siap,
      modeAplikasi,
      ditutup,
      siapInstallNative,
      butuhPanduanIos,
    })
  ) {
    return null;
  }

  const tutupBanner = () => {
    try {
      localStorage.setItem(KUNCI_TUTUP_BANNER_PWA, "1");
    } catch {
      // Abaikan kegagalan storage pada mode private yang ketat.
    }
    window.dispatchEvent(new Event(EVENT_TUTUP));
  };

  return (
    <aside
      data-tanpa-animasi
      aria-label="Pasang aplikasi Kodie"
      className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-kartu sm:flex-row sm:items-center sm:justify-between md:px-5"
    >
      <div className="flex min-w-0 items-start gap-3 sm:items-center">
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-subtle text-primary-di-subtle"
        >
          <Smartphone className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="font-display text-base font-bold text-text">Pasang aplikasi Kodie</p>
          <p className="text-sm leading-6 text-text-muted">
            Buka area {peranLabel ? peranLabel.toLowerCase() : "akun"} langsung dari layar utama tanpa perlu membuka browser.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-2">
        <Tombol varian="kedua" onClick={() => void pasangAplikasi()} className="whitespace-nowrap">
          <Download aria-hidden className="size-4" />
          {siapInstallNative ? "Pasang aplikasi" : "Cara pasang"}
        </Tombol>
        <button
          type="button"
          aria-label="Tutup ajakan pasang aplikasi"
          onClick={tutupBanner}
          className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-full text-text-muted transition-colors hover:bg-surface-sunken hover:text-text"
        >
          <X aria-hidden className="size-5" />
        </button>
      </div>
    </aside>
  );
}
