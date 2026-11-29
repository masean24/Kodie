"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { PlusSquare, Share, Smartphone, X } from "lucide-react";
import { Tombol } from "@/components/ui/tombol";
import { apakahIos, apakahModeAplikasi, type BeforeInstallPromptEvent } from "@/lib/pwa";

type KonteksPwa = {
  siap: boolean;
  modeAplikasi: boolean;
  siapInstallNative: boolean;
  butuhPanduanIos: boolean;
  pasangAplikasi: () => Promise<void>;
};

const Konteks = createContext<KonteksPwa>({
  siap: false,
  modeAplikasi: false,
  siapInstallNative: false,
  butuhPanduanIos: false,
  pasangAplikasi: async () => {},
});

function langgananKosong() {
  return () => {};
}

function langgananModeAplikasi(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const mql = window.matchMedia("(display-mode: standalone)");
  mql.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    mql.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

function bacaModeAplikasi(): boolean {
  if (typeof window === "undefined") return false;
  const mediaStandalone =
    typeof window.matchMedia === "function" ? window.matchMedia("(display-mode: standalone)").matches : false;
  const navStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return apakahModeAplikasi(mediaStandalone, navStandalone);
}

/**
 * Menyediakan status instalasi PWA, mendaftarkan Service Worker `/sw.js`, menangkap
 * `beforeinstallprompt`, dan menampilkan dialog panduan pemasangan manual bila diperlukan.
 */
export function PenyediaPwa({ children }: { children: ReactNode }) {
  const siap = useSyncExternalStore(
    langgananKosong,
    () => true,
    () => false,
  );
  const modeAplikasi = useSyncExternalStore(langgananModeAplikasi, bacaModeAplikasi, () => false);
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [bukaPanduan, setBukaPanduan] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const tangkapPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const saatTerpasang = () => {
      setPromptEvent(null);
      setBukaPanduan(false);
    };

    window.addEventListener("beforeinstallprompt", tangkapPrompt);
    window.addEventListener("appinstalled", saatTerpasang);

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Kegagalan registrasi SW (misalnya mode private tertentu) tidak boleh mengganggu web.
      });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", tangkapPrompt);
      window.removeEventListener("appinstalled", saatTerpasang);
    };
  }, []);

  useEffect(() => {
    if (!bukaPanduan) return;
    // Fokus pindah ke dialog saat dibuka dan kembali ke tombol pemicu saat ditutup (pengguna keyboard & pembaca layar).
    const pemicu = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const saatEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBukaPanduan(false);
    };
    window.addEventListener("keydown", saatEscape);
    return () => {
      window.removeEventListener("keydown", saatEscape);
      pemicu?.focus();
    };
  }, [bukaPanduan]);

  const butuhPanduanIos =
    siap && !modeAplikasi && apakahIos(window.navigator.userAgent, window.navigator.maxTouchPoints);

  const pasangAplikasi = useCallback(async () => {
    if (promptEvent) {
      const target = promptEvent;
      setPromptEvent(null);
      try {
        await target.prompt();
        await target.userChoice;
      } catch {
        // Jika prompt dibatalkan sistem, pengguna tetap dapat memakai web normal.
      }
      return;
    }
    setBukaPanduan(true);
  }, [promptEvent]);

  const nilai = useMemo<KonteksPwa>(
    () => ({
      siap,
      modeAplikasi,
      siapInstallNative: Boolean(promptEvent),
      butuhPanduanIos,
      pasangAplikasi,
    }),
    [siap, modeAplikasi, promptEvent, butuhPanduanIos, pasangAplikasi],
  );

  return (
    <Konteks.Provider value={nilai}>
      {children}
      {bukaPanduan ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onClick={() => setBukaPanduan(false)}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-panduan-pwa"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md focus:outline-none rounded-card border border-border bg-surface-raised p-6 shadow-mengambang"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-subtle text-primary-di-subtle"
                >
                  <Smartphone className="size-5" />
                </span>
                <div>
                  <h2 id="judul-panduan-pwa" className="font-display text-lg font-bold text-text">
                    Pasang aplikasi Kodie
                  </h2>
                  <p className="text-sm text-text-muted">Buka dashboard langsung tanpa mengetik alamat web.</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup panduan pasang aplikasi"
                onClick={() => setBukaPanduan(false)}
                className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-full text-text-muted transition-colors hover:bg-surface-sunken hover:text-text"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>

            {butuhPanduanIos ? (
              <ol className="mt-4 flex flex-col gap-3 text-base leading-6 text-text">
                <li className="flex items-start gap-3 rounded-card-sm bg-surface-sunken p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    1
                  </span>
                  <span>
                    Ketuk ikon <strong className="inline-flex items-center gap-1"><Share aria-hidden className="size-4" /> Bagikan (Share)</strong> di bilah browser iPhone/iPad Anda.
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-card-sm bg-surface-sunken p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    2
                  </span>
                  <span>
                    Gulir lalu pilih <strong className="inline-flex items-center gap-1"><PlusSquare aria-hidden className="size-4" /> Tambah ke Layar Utama</strong> (<em>Add to Home Screen</em>).
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-card-sm bg-surface-sunken p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    3
                  </span>
                  <span>
                    Ketuk <strong>Tambah</strong> di pojok kanan atas. Ikon Kodie akan muncul di layar utama.
                  </span>
                </li>
              </ol>
            ) : (
              <div className="mt-4 flex flex-col gap-3 text-base leading-6 text-text">
                <p className="rounded-card-sm bg-surface-sunken p-3.5 text-text-muted">
                  Di Chrome atau Edge, klik ikon <strong>Pasang / Install</strong> di ujung kanan bilah alamat, atau buka
                  menu browser (⋮) lalu pilih <strong>Tambahkan ke layar utama / Install app</strong>.
                </p>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <Tombol varian="utama" onClick={() => setBukaPanduan(false)}>
                Mengerti
              </Tombol>
            </div>
          </div>
        </div>
      ) : null}
    </Konteks.Provider>
  );
}

export function usePwa() {
  return useContext(Konteks);
}
