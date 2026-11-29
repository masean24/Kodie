"use client";

import { useEffect } from "react";
import { ringkasPerangkat } from "@/lib/aktivitas-user";
import { pakaiMock } from "@/lib/api/sumber";

const JEDA_PING_MS = 120_000;
const INTERVAL_PING_MS = 180_000;

/**
 * Mengirim sinyal aktivitas ringan (maks. 1x per 2 menit) bagi pengguna yang sedang membuka halaman
 * agar admin dapat mengetahui user mana yang sedang aktif / baru-baru ini login.
 */
export function PelacakAktivitas({ penggunaId }: { penggunaId: string }) {
  useEffect(() => {
    if (pakaiMock || typeof window === "undefined") return;

    const kunci = `kodie:aktivitas:${penggunaId}`;
    let berhenti = false;

    const kirimPing = async () => {
      if (berhenti || document.visibilityState === "hidden") return;
      try {
        const sekarang = Date.now();
        const terakhir = Number(localStorage.getItem(kunci) ?? "0");
        if (Number.isFinite(terakhir) && sekarang - terakhir < JEDA_PING_MS) return;
        localStorage.setItem(kunci, String(sekarang));

        const { buatClientBrowser } = await import("@/lib/supabase/browser");
        const supabase = buatClientBrowser();
        await supabase.rpc("catat_aktivitas_user", {
          p_aksi: "aktif",
          p_perangkat: ringkasPerangkat(navigator.userAgent) ?? undefined,
          p_sumber: "web",
        });
      } catch {
        // Kegagalan jaringan sesekali pada heartbeat tidak boleh mengganggu pengguna.
      }
    };

    void kirimPing();
    const saatTerlihat = () => {
      if (document.visibilityState === "visible") void kirimPing();
    };
    document.addEventListener("visibilitychange", saatTerlihat);
    const timer = window.setInterval(() => void kirimPing(), INTERVAL_PING_MS);

    return () => {
      berhenti = true;
      document.removeEventListener("visibilitychange", saatTerlihat);
      window.clearInterval(timer);
    };
  }, [penggunaId]);

  return null;
}
