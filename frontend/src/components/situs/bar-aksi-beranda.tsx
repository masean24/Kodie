"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Gift, MessageCircle } from "lucide-react";
import { cx } from "@/lib/cx";

/**
 * Bar aksi menempel di bawah beranda versi ponsel (< md): Tes minat, Trial gratis (bila fitur aktif), dan Kiko.
 * Muncul setelah tombol aksi di hero terlewati, jadi tidak dobel dengan tombol hero. Maskot Kiko melayang
 * disembunyikan di beranda ponsel (lihat `widget-kiko.tsx`); tombol Kiko di sini membuka panel yang sama.
 */
export function BarAksiBeranda({ trial }: { trial: boolean }) {
  const [tampil, setTampil] = useState(false);

  useEffect(() => {
    const aksiHero = document.querySelector('[data-hero="aksi"]');
    if (!aksiHero) return;
    const io = new IntersectionObserver(([e]) => setTampil(!(e?.isIntersecting ?? true) && (e?.boundingClientRect.top ?? 1) < 0));
    io.observe(aksiHero);
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* Ruang di akhir halaman agar footer tidak tertutup bar. */}
      <div aria-hidden className="h-[calc(5rem+env(safe-area-inset-bottom))] md:hidden" />
      <div
        className={cx(
          "tanpa-cetak fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 motion-reduce:transition-none md:hidden",
          tampil ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
        aria-hidden={!tampil}
      >
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <Link
            href="/tes-minat"
            tabIndex={tampil ? undefined : -1}
            className="flex min-h-touch flex-1 items-center justify-center rounded-full bg-cta px-3 font-display text-sm font-bold text-ink"
          >
            Tes minat
          </Link>
          {trial ? (
            <Link
              href="/kelas?trial=1"
              tabIndex={tampil ? undefined : -1}
              className="flex min-h-touch flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-3 font-display text-sm font-bold text-white"
            >
              <Gift aria-hidden className="size-4" /> Trial gratis
            </Link>
          ) : null}
          <button
            type="button"
            tabIndex={tampil ? undefined : -1}
            onClick={() => window.dispatchEvent(new Event("kodie:buka-kiko"))}
            aria-label="Tanya Kiko"
            className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-lime bg-white text-primary"
          >
            <MessageCircle aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </>
  );
}
