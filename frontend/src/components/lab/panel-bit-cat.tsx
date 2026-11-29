"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Loader2, Pencil, Play, RefreshCw, Target, X } from "lucide-react";
import { cx } from "@/lib/cx";
import type { BerkasTemuan, ResponsLabMentor, TemuanLab, TingkatTemuan } from "@/lib/lab/mentor";
import { AvatarBitCat } from "./avatar-bit-cat";

const LABEL_BERKAS: Record<BerkasTemuan, string> = {
  html: "index.html",
  css: "style.css",
  js: "script.js",
  "main.py": "main.py",
  "turtle.py": "turtle.py",
  blok: "Papan blok",
};

const LABEL_TINGKAT: Record<TingkatTemuan, string> = {
  error: "Galat",
  warn: "Peringatan",
  hint: "Petunjuk",
};

/** Tombol sekunder berbingkai di panel taktil (min. 44 px). */
const TOMBOL_BINGKAI =
  "inline-flex min-h-touch items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-border-strong bg-surface px-3 text-sm font-bold text-text transition-colors hover:border-primary disabled:opacity-50";

/**
 * Panel Bit-Cat Mentor gaya taktil (opsi A "Tactile Kodie"): satu temuan per tampilan, berpindah dengan ← →.
 * `tampilan="melayang"` dipasang induknya di samping baris temuan (desktop), `"lembar"` menempel di bawah layar (ponsel).
 */
export function PanelBitCat({
  hasil,
  memuat,
  galat,
  tujuan,
  temuanAktifId,
  tampilan,
  onUbahTujuan,
  onPeriksa,
  onMintaLevel2,
  onPerbaikiTemuan,
  onGantiTemuan,
  onJalankan,
  onTutup,
}: {
  hasil: ResponsLabMentor | null;
  memuat: boolean;
  galat: string | null;
  tujuan: string;
  temuanAktifId: string | null;
  tampilan: "melayang" | "lembar";
  onUbahTujuan: (nilai: string) => void;
  onPeriksa: () => void;
  onMintaLevel2: () => void;
  /** Pindah ke baris temuan dan fokus ke editor untuk memperbaikinya. */
  onPerbaikiTemuan: (t: TemuanLab) => void;
  /** Ganti temuan yang ditampilkan (← →) tanpa memindahkan fokus keyboard. */
  onGantiTemuan: (t: TemuanLab) => void;
  onJalankan: () => void;
  onTutup: () => void;
}) {
  const [tujuanBuka, setTujuanBuka] = useState(false);

  const temuan = hasil?.temuan ?? [];
  const indeks = Math.max(
    0,
    temuan.findIndex((t) => t.id === temuanAktifId),
  );
  const aktif = temuan[indeks] ?? null;
  const banyak = temuan.length > 1;

  const geser = (arah: 1 | -1) => {
    if (!banyak) return;
    onGantiTemuan(temuan[(indeks + arah + temuan.length) % temuan.length]);
  };

  const subjudul = memuat
    ? "Memeriksa…"
    : aktif
      ? `Temuan ${indeks + 1}/${temuan.length}`
      : hasil
        ? "0 temuan"
        : "Siap memeriksa";

  return (
    <section
      aria-labelledby="judul-bit-cat"
      data-tanpa-animasi
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onTutup();
        }
      }}
      className={cx(
        "bitcat-taktil overflow-hidden",
        tampilan === "melayang" ? "bitcat-muncul" : "bitcat-naik flex max-h-full min-h-0 flex-col",
      )}
    >
      {/* Pengumuman pembaca layar: hasil pemeriksaan, bukan setiap perpindahan temuan. */}
      <p aria-live="polite" className="sr-only">
        {memuat ? "Bit-Cat sedang memeriksa kodemu." : galat ? galat : (hasil?.ringkasan ?? "")}
      </p>

      {/* Kepala */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-border-strong bg-surface-sunken px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <AvatarBitCat ukuran="kecil" bentuk="taktil" />
          <div className="min-w-0 leading-tight">
            <h2 id="judul-bit-cat" className="font-display text-sm font-extrabold tracking-wide text-text uppercase">
              Bit-Cat
            </h2>
            <p className="truncate font-mono text-sm text-text-muted">{subjudul}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {banyak ? (
            <>
              <button type="button" onClick={() => geser(-1)} aria-label="Temuan sebelumnya" className={cx(TOMBOL_BINGKAI, "w-11 px-0")}>
                <ArrowLeft aria-hidden className="size-4" />
              </button>
              <button type="button" onClick={() => geser(1)} aria-label="Temuan berikutnya" className={cx(TOMBOL_BINGKAI, "w-11 px-0")}>
                <ArrowRight aria-hidden className="size-4" />
              </button>
            </>
          ) : null}
          <button type="button" onClick={onTutup} aria-label="Tutup Bit-Cat Mentor" className={cx(TOMBOL_BINGKAI, "w-11 px-0 text-text-muted")}>
            <X aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <div className={cx("flex flex-col gap-3 p-4", tampilan === "lembar" && "min-h-0 overflow-y-auto")}>
        {galat ? (
          <div className="flex flex-col gap-3 rounded-xl border-2 border-danger/50 bg-danger-subtle p-3 text-sm text-danger">
            <p className="font-semibold">{galat}</p>
            <button type="button" onClick={onPeriksa} className={cx(TOMBOL_BINGKAI, "self-start")}>
              <RefreshCw aria-hidden className="size-4" />
              Coba lagi
            </button>
          </div>
        ) : memuat && !hasil ? (
          <div className="flex items-center gap-3 rounded-xl border-2 border-dashed border-border-strong bg-surface-sunken p-3 text-sm font-semibold text-text-muted">
            <Loader2 aria-hidden className="size-5 shrink-0 animate-spin text-primary" />
            <span>Bit-Cat sedang membaca baris kodemu dan menyiapkan petunjuk…</span>
          </div>
        ) : aktif ? (
          <IsiTemuan
            temuan={aktif}
            level={hasil?.level ?? 1}
            bolehLevel2={Boolean(hasil?.boleh_level_2) && hasil?.level === 1}
            memuat={memuat}
            onPerbaiki={() => onPerbaikiTemuan(aktif)}
            onMintaLevel2={onMintaLevel2}
            onPeriksa={onPeriksa}
          />
        ) : hasil ? (
          <div className="flex items-start gap-3">
            {hasil.status === "kode_rapi" ? (
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg border-2 border-ink bg-lime text-ink">
                <Check className="size-5" />
              </span>
            ) : (
              <AvatarBitCat ukuran="kecil" bentuk="taktil" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-display text-base font-bold text-text">
                {hasil.status === "kode_rapi" ? "Kodemu bersih" : "Catatan Bit-Cat"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-text-muted">{hasil.ringkasan}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {hasil.status === "kode_rapi" ? (
                  <button
                    type="button"
                    onClick={onJalankan}
                    className="tombol-taktil inline-flex min-h-touch items-center gap-1.5 rounded-lg bg-lime px-4 font-display text-sm font-extrabold text-ink"
                  >
                    <Play aria-hidden className="size-4 fill-current" />
                    Jalankan
                  </button>
                ) : null}
                <button type="button" onClick={onPeriksa} disabled={memuat} className={TOMBOL_BINGKAI}>
                  <RefreshCw aria-hidden className={cx("size-4", memuat && "animate-spin")} />
                  Periksa ulang
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Tujuan opsional: membantu Bit-Cat mengecek logika, dilipat agar panel tetap ringkas. */}
        <div className="border-t-2 border-dashed border-border-strong pt-3">
          <button
            type="button"
            aria-expanded={tujuanBuka}
            aria-controls="tujuan-bit-cat"
            onClick={() => setTujuanBuka((v) => !v)}
            className="inline-flex min-h-touch items-center gap-1.5 text-sm font-bold text-text underline decoration-dotted underline-offset-4 hover:text-primary"
          >
            <Target aria-hidden className="size-4" />
            {tujuan.trim() ? "Ubah tujuanmu" : "Tulis tujuanmu (opsional)"}
          </button>
          {tujuanBuka ? (
            <form
              id="tujuan-bit-cat"
              onSubmit={(e) => {
                e.preventDefault();
                setTujuanBuka(false);
                onPeriksa();
              }}
              className="mt-2 flex flex-col gap-2"
            >
              <label htmlFor="tujuan-lab" className="text-sm font-bold text-text">
                Apa yang sedang kamu coba buat?
              </label>
              <input
                id="tujuan-lab"
                type="text"
                value={tujuan}
                maxLength={240}
                onChange={(e) => onUbahTujuan(e.target.value)}
                placeholder="Contoh: tombol bisa menghitung klik"
                className="min-h-touch w-full rounded-lg border-2 border-border-strong bg-surface-sunken px-3 text-base text-text placeholder:text-text-muted"
              />
              <button type="submit" disabled={memuat} className={cx(TOMBOL_BINGKAI, "self-start")}>
                {memuat ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <RefreshCw aria-hidden className="size-4" />}
                Periksa dengan tujuan ini
              </button>
            </form>
          ) : null}
          <p className="mt-1 text-sm text-text-muted">
            Hanya petunjuk, bukan jawaban jadi.
            {hasil?.sumber === "lokal" ? " Diperiksa cepat di perangkat ini (tanpa server AI)." : ""}
          </p>
        </div>
      </div>
    </section>
  );
}

function IsiTemuan({
  temuan,
  level,
  bolehLevel2,
  memuat,
  onPerbaiki,
  onMintaLevel2,
  onPeriksa,
}: {
  temuan: TemuanLab;
  level: 1 | 2;
  bolehLevel2: boolean;
  memuat: boolean;
  onPerbaiki: () => void;
  onMintaLevel2: () => void;
  onPeriksa: () => void;
}) {
  const namaBerkas = LABEL_BERKAS[temuan.berkas];
  const bisaSorot = temuan.berkas !== "blok" && temuan.baris !== null;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-md bg-royal px-2 py-0.5 font-mono text-sm font-bold text-white">
          {bisaSorot ? `${namaBerkas} : baris ${temuan.baris}` : namaBerkas}
        </span>
        <span className="font-mono text-sm text-text-muted">
          {LABEL_TINGKAT[temuan.tingkat]} · level {level}
        </span>
      </div>

      <div>
        <h3 className="font-display text-base leading-snug font-extrabold text-text">{temuan.judul}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{temuan.petunjuk}</p>
      </div>

      <div className="rounded-xl border-2 border-dashed border-border-strong bg-surface-sunken p-3">
        <p className="text-sm leading-relaxed font-medium text-text">{temuan.pertanyaan_pemandu}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {bisaSorot ? (
          <button
            type="button"
            onClick={onPerbaiki}
            className="tombol-taktil inline-flex min-h-touch items-center gap-1.5 rounded-lg bg-lime px-4 font-display text-sm font-extrabold text-ink"
          >
            <Pencil aria-hidden className="size-4" />
            Perbaiki baris {temuan.baris}
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-1.5">
          {bolehLevel2 ? (
            <button type="button" onClick={onMintaLevel2} disabled={memuat} className={TOMBOL_BINGKAI}>
              Petunjuk 2
            </button>
          ) : null}
          <button
            type="button"
            onClick={onPeriksa}
            disabled={memuat}
            aria-label="Periksa ulang kodemu"
            title="Periksa ulang"
            className={cx(TOMBOL_BINGKAI, "w-11 px-0 text-text-muted")}
          >
            <RefreshCw aria-hidden className={cx("size-4", memuat && "animate-spin")} />
          </button>
        </div>
      </div>
    </>
  );
}
