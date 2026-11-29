import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { SimbolKodie } from "@/components/situs/logo";
import { Kartu, Kontainer } from "@/components/ui/dasar";
import { TombolTautan } from "@/components/ui/tombol";
import { TombolMuatUlang } from "@/components/pwa/tombol-muat-ulang";

export const metadata: Metadata = {
  title: "Sedang offline",
  description: "Koneksi internet terputus saat membuka aplikasi Kodie.",
  robots: { index: false, follow: false },
};

/** Halaman cadangan statis yang disajikan Service Worker saat perangkat offline. */
export default function HalamanOffline() {
  return (
    <main id="konten" tabIndex={-1} className="grid min-h-dvh flex-1 place-items-center bg-bg py-10 focus:outline-none">
      <Kontainer className="flex justify-center">
        <Kartu className="flex w-full max-w-lg flex-col items-center gap-5 border border-border text-center shadow-kartu">
          <div className="flex items-center gap-3">
            <SimbolKodie className="h-10" />
            <span className="font-display text-2xl font-extrabold tracking-tight text-text">Kodie</span>
          </div>

          <span
            aria-hidden
            className="grid size-16 place-items-center rounded-full bg-warning-subtle text-warning ring-1 ring-warning/25 ring-inset"
          >
            <WifiOff className="size-8" />
          </span>

          <div className="flex flex-col gap-2">
            <h1 className="text-2xl leading-tight font-extrabold text-text md:text-32">Kamu sedang offline</h1>
            <p className="text-base leading-7 text-text-muted">
              Jadwal kelas, link Google Meet, pembayaran, dan dashboard akun membutuhkan koneksi internet agar data tetap terbaru.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <TombolMuatUlang />
            <TombolTautan href="/mulai" varian="kedua">
              Kembali ke dashboard
            </TombolTautan>
          </div>
        </Kartu>
      </Kontainer>
    </main>
  );
}
