"use client";

import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Maximize2, X } from "lucide-react";

function Kerangka() {
  return (
    <div
      role="status"
      aria-label="Memuat simulasi kelas"
      className="aspect-video animate-pulse rounded-[16px] bg-[#0b1220] lg:aspect-auto lg:h-[690px] lg:rounded-[24px]"
    />
  );
}

const SimulasiKelas = dynamic(() => import("./simulasi-kelas"), { ssr: false, loading: Kerangka });

const MQ_DESKTOP = "(min-width: 1024px)";
function langganan(cb: () => void) {
  const mq = window.matchMedia(MQ_DESKTOP);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

/** Lebar render pratinjau ponsel: cukup untuk tata letak desktop simulasi (container `@4xl` = 896 px). */
const LEBAR_RENDER = 960;
const TINGGI_TARGET = (LEBAR_RENDER * 9) / 16;

/**
 * Ponsel & tablet: simulasi dirender dengan tata letak desktop pada lebar tetap, lalu diperkecil agar pas
 * bingkai 16:9 (tetap bisa diklik). Tombol "Layar penuh" membuka versi ponsel yang nyaman disentuh.
 */
function PratinjauPonsel() {
  const luar = useRef<HTMLDivElement>(null);
  const dalam = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(0.35);
  const [tinggiPanel, setTinggiPanel] = useState(460);
  const [penuh, setPenuh] = useState(false);

  // Skala mengikuti lebar bingkai.
  useLayoutEffect(() => {
    const el = luar.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSkala((e?.contentRect.width ?? LEBAR_RENDER) / LEBAR_RENDER));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Tinggi panel utama disesuaikan sekali supaya total tinggi simulasi = 16:9 dari lebar render.
  useEffect(() => {
    const el = dalam.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const lebih = el.offsetHeight - TINGGI_TARGET;
      if (Math.abs(lebih) > 2) setTinggiPanel((t) => Math.max(320, Math.round(t - lebih)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!penuh) return;
    const html = document.documentElement;
    const lama = html.style.overflow;
    html.style.overflow = "hidden";
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && setPenuh(false);
    window.addEventListener("keydown", tutup);
    return () => {
      html.style.overflow = lama;
      window.removeEventListener("keydown", tutup);
    };
  }, [penuh]);

  return (
    <>
      <div ref={luar} className="relative aspect-video overflow-hidden rounded-[16px] bg-[#202124] shadow-2xl">
        {penuh ? null : (
          <div
            ref={dalam}
            className="@container absolute left-0 top-0 origin-top-left"
            style={{ width: LEBAR_RENDER, transform: `scale(${skala})`, ["--sk-tinggi" as string]: `${tinggiPanel}px` }}
          >
            <SimulasiKelas paksaDesktop />
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => setPenuh(true)}
        className="mx-auto mt-3 flex min-h-touch items-center gap-2 rounded-full border border-border bg-surface px-4 font-display text-sm font-semibold"
      >
        <Maximize2 aria-hidden className="size-4" /> Buka layar penuh
      </button>
      {penuh ? (
        <div role="dialog" aria-modal="true" aria-label="Simulasi kelas live" className="fixed inset-0 z-[60] flex flex-col bg-[#0b0c10] p-3">
          <button
            type="button"
            onClick={() => setPenuh(false)}
            className="mb-3 ml-auto flex min-h-touch items-center gap-2 rounded-full bg-white/10 px-4 font-display text-sm font-semibold text-white"
          >
            <X aria-hidden className="size-4" /> Tutup
          </button>
          <div className="@container min-h-0 flex-1 overflow-y-auto">
            <SimulasiKelas />
          </div>
        </div>
      ) : null}
    </>
  );
}

/**
 * Memuat simulasi kelas live hanya saat pengunjung sudah mendekati section-nya (±600 px sebelum terlihat),
 * jadi kode dan DOM simulasi tidak ikut muatan awal beranda dan tidak memengaruhi LCP.
 */
export function SimulasiKelasMalas() {
  const penanda = useRef<HTMLDivElement>(null);
  const [muat, setMuat] = useState(false);
  const desktop = useSyncExternalStore(langganan, () => window.matchMedia(MQ_DESKTOP).matches, () => true);

  useEffect(() => {
    const el = penanda.current;
    if (!el || muat) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setMuat(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [muat]);

  return (
    <div ref={penanda} data-tanpa-animasi>
      {!muat ? (
        <Kerangka />
      ) : desktop ? (
        <div className="@container">
          <SimulasiKelas />
        </div>
      ) : (
        <PratinjauPonsel />
      )}
    </div>
  );
}
