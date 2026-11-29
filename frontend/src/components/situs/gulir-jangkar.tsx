"use client";

import { useEffect } from "react";

/**
 * Tautan jangkar di halaman yang sama (misalnya `#posisi` di /karier) digulir halus ke tujuannya, bukan melompat.
 * Sengaja tidak memakai `scroll-behavior: smooth` global: itu ikut mengubah semua `scrollTo` (pemulihan scroll
 * navigasi, ScrollTrigger, gulir otomatis form). Jarak dari header tetap mengikuti `scroll-mt-*` pada target.
 * Menghormati `prefers-reduced-motion` dan memindahkan fokus ke target agar pengguna keyboard ikut berpindah.
 */
export function GulirJangkar() {
  useEffect(() => {
    const saatKlik = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const tautan = (e.target as Element | null)?.closest?.("a[href*='#']");
      if (!(tautan instanceof HTMLAnchorElement) || tautan.target === "_blank") return;
      const url = new URL(tautan.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
      const id = decodeURIComponent(url.hash.slice(1));
      const tujuan = id ? document.getElementById(id) : null;
      if (!tujuan) return;

      e.preventDefault();
      const kurangiGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      tujuan.scrollIntoView({ behavior: kurangiGerak ? "auto" : "smooth", block: "start" });
      if (location.hash !== url.hash) history.pushState(history.state, "", url.hash);
      if (!tujuan.hasAttribute("tabindex")) tujuan.setAttribute("tabindex", "-1");
      tujuan.focus({ preventScroll: true });
    };
    // Fase capture: berjalan sebelum `next/link`, yang melewati navigasinya bila event sudah `defaultPrevented`.
    document.addEventListener("click", saatKlik, true);
    return () => document.removeEventListener("click", saatKlik, true);
  }, []);

  return null;
}
