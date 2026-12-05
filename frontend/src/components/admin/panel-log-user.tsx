"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, RefreshCw, SlidersHorizontal, X } from "lucide-react";
import type {
  AksiLogUser,
  DataLogAktivitasUser,
  ItemRiwayatLogUser,
  ItemStatusUserAdmin,
  Peran,
  StatusKehadiranUser,
} from "@/types/database";
import {
  formatRelatifSingkat,
  LABEL_AKSI_USER,
  LABEL_KEHADIRAN_USER,
  potongHalaman,
  waktuUtamaKehadiran,
} from "@/lib/aktivitas-user";
import { cx } from "@/lib/cx";
import { formatTanggalJam } from "@/lib/format";
import { LABEL_STATUS, NAMA_PERAN } from "@/lib/peran";
import { Lencana, StateKosong } from "@/components/ui/dasar";
import { Pilihan } from "@/components/ui/formulir";
import { Tombol } from "@/components/ui/tombol";

export type TabLogUser = "kehadiran" | "riwayat";

const OPSI_KEHADIRAN: { nilai: StatusKehadiranUser | "semua"; label: string }[] = [
  { nilai: "semua", label: "Semua status" },
  { nilai: "sedang_aktif", label: "Sedang aktif (online)" },
  { nilai: "baru_login", label: "Baru login (24 jam)" },
  { nilai: "sudah_keluar", label: "Sudah keluar" },
  { nilai: "offline", label: "Offline (> 24 jam)" },
  { nilai: "belum_pernah", label: "Belum pernah login" },
];

const OPSI_AKSI: { nilai: AksiLogUser | "semua"; label: string }[] = [
  { nilai: "semua", label: "Semua kejadian" },
  { nilai: "login", label: "Masuk" },
  { nilai: "logout", label: "Keluar" },
  { nilai: "daftar", label: "Daftar" },
];

const OPSI_PERAN: { nilai: Peran | "semua"; label: string }[] = [
  { nilai: "semua", label: "Semua peran" },
  { nilai: "orang_tua", label: "Orang tua" },
  { nilai: "siswa", label: "Siswa" },
  { nilai: "pengajar", label: "Pengajar" },
  { nilai: "admin", label: "Admin" },
];

const OPSI_PER_HALAMAN = [10, 20, 50] as const;

function nadaKehadiran(status: StatusKehadiranUser) {
  if (status === "sedang_aktif") return "sukses" as const;
  if (status === "baru_login") return "info" as const;
  if (status === "belum_pernah") return "peringatan" as const;
  return "netral" as const;
}

function nadaAksi(aksi: AksiLogUser) {
  if (aksi === "login") return "sukses" as const;
  if (aksi === "daftar") return "info" as const;
  return "netral" as const;
}

function hitungNomorHalaman(halaman: number, totalHalaman: number): number[] {
  const start = Math.max(1, Math.min(halaman - 2, totalHalaman - 4));
  const end = Math.min(totalHalaman, start + 4);
  const hasil: number[] = [];
  for (let i = start; i <= end; i += 1) hasil.push(i);
  return hasil;
}

function sumberPerangkatLog(l: ItemRiwayatLogUser) {
  return l.perangkat ?? (l.sumber === "auth_history" ? "Riwayat sesi Auth" : "—");
}

function BarPaginasi({
  halaman,
  totalHalaman,
  totalItem,
  dari,
  sampai,
  satuan,
  onPindah,
}: {
  halaman: number;
  totalHalaman: number;
  totalItem: number;
  dari: number;
  sampai: number;
  satuan: string;
  onPindah: (tujuan: number) => void;
}) {
  if (totalItem === 0) return null;
  const nomor = hitungNomorHalaman(halaman, totalHalaman);

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-surface px-4 py-3 text-sm"
    >
      <p className="text-text-muted tabular-nums">
        Menampilkan <strong className="text-text">{dari}</strong>–<strong className="text-text">{sampai}</strong> dari{" "}
        <strong className="text-text">{totalItem}</strong> {satuan}
      </p>

      <div className="flex items-center gap-1.5">
        <Tombol
          varian="kedua"
          onClick={() => onPindah(halaman - 1)}
          disabled={halaman <= 1}
          aria-label="Halaman sebelumnya"
          className="px-3 text-sm"
        >
          <ChevronLeft aria-hidden className="size-4" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </Tombol>

        <span className="px-2 text-text-muted tabular-nums sm:hidden">
          Hal. <strong className="text-text">{halaman}</strong> / {totalHalaman}
        </span>

        <div className="hidden items-center gap-1 sm:flex">
          {nomor.map((n) => {
            const aktif = n === halaman;
            return (
              <button
                key={n}
                type="button"
                onClick={() => onPindah(n)}
                aria-current={aktif ? "page" : undefined}
                className={cx(
                  "grid min-h-touch min-w-touch place-items-center rounded-full px-2.5 text-sm font-semibold tabular-nums transition-colors",
                  aktif
                    ? "bg-primary text-primary-foreground"
                    : "text-text hover:bg-surface-sunken",
                )}
              >
                {n}
              </button>
            );
          })}
        </div>

        <Tombol
          varian="kedua"
          onClick={() => onPindah(halaman + 1)}
          disabled={halaman >= totalHalaman}
          aria-label="Halaman berikutnya"
          className="px-3 text-sm"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight aria-hidden className="size-4" />
        </Tombol>
      </div>
    </nav>
  );
}

export function PanelLogUser({
  ringkasan,
  daftarUser,
  riwayatLog,
  sekarangIso,
  initialStatus,
  initialPeran,
  initialCari,
  initialTab,
}: {
  ringkasan: DataLogAktivitasUser["ringkasan"];
  daftarUser: ItemStatusUserAdmin[];
  riwayatLog: ItemRiwayatLogUser[];
  sekarangIso: string;
  initialStatus: StatusKehadiranUser | "semua";
  initialPeran: Peran | "semua";
  initialCari: string;
  initialTab: TabLogUser;
}) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  const [tab, setTab] = useState<TabLogUser>(initialTab);
  const [status, setStatus] = useState<StatusKehadiranUser | "semua">(initialStatus);
  const [aksi, setAksi] = useState<AksiLogUser | "semua">("semua");
  const [peran, setPeran] = useState<Peran | "semua">(initialPeran);
  const [cari, setCari] = useState(initialCari);
  const [perHalaman, setPerHalaman] = useState<number>(10);
  const [halamanKehadiran, setHalamanKehadiran] = useState(1);
  const [halamanRiwayat, setHalamanRiwayat] = useState(1);
  const [bukaFilterMobile, setBukaFilterMobile] = useState(false);

  const sekarang = useMemo(() => new Date(sekarangIso), [sekarangIso]);
  const needle = cari.trim().toLowerCase();

  const daftarUserTersaring = useMemo(
    () =>
      daftarUser.filter((u) => {
        if (status !== "semua" && u.status_kehadiran !== status) return false;
        if (peran !== "semua" && u.peran !== peran) return false;
        if (needle) {
          const cocokNama = u.nama.toLowerCase().includes(needle);
          const cocokEmail = (u.email ?? "").toLowerCase().includes(needle);
          if (!cocokNama && !cocokEmail) return false;
        }
        return true;
      }),
    [daftarUser, status, peran, needle],
  );

  const riwayatTersaring = useMemo(
    () =>
      riwayatLog.filter((l) => {
        if (aksi !== "semua" && l.aksi !== aksi) return false;
        if (peran !== "semua" && l.peran !== peran) return false;
        if (needle) {
          const cocokNama = l.nama.toLowerCase().includes(needle);
          const cocokEmail = (l.email ?? "").toLowerCase().includes(needle);
          if (!cocokNama && !cocokEmail) return false;
        }
        return true;
      }),
    [riwayatLog, aksi, peran, needle],
  );

  const halamanUser = useMemo(
    () => potongHalaman(daftarUserTersaring, halamanKehadiran, perHalaman),
    [daftarUserTersaring, halamanKehadiran, perHalaman],
  );

  const halamanLog = useMemo(
    () => potongHalaman(riwayatTersaring, halamanRiwayat, perHalaman),
    [riwayatTersaring, halamanRiwayat, perHalaman],
  );

  const toggleKartuStatus = (target: StatusKehadiranUser) => {
    setTab("kehadiran");
    setStatus((prev) => (prev === target ? "semua" : target));
    setHalamanKehadiran(1);
  };

  const resetSemuaFilter = () => {
    setStatus("semua");
    setAksi("semua");
    setPeran("semua");
    setCari("");
    setHalamanKehadiran(1);
    setHalamanRiwayat(1);
  };

  const kartuAktifDefault =
    tab === "kehadiran" && status === "semua" && peran === "semua" && !needle;

  const jumlahFilterAktif =
    ((tab === "kehadiran" ? status !== "semua" : aksi !== "semua") ? 1 : 0) +
    (peran !== "semua" ? 1 : 0) +
    (perHalaman !== 10 ? 1 : 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => toggleKartuStatus("sedang_aktif")}
          aria-pressed={tab === "kehadiran" && status === "sedang_aktif"}
          className={cx(
            "rounded-card bg-surface p-4 text-left transition-shadow hover:bg-surface-sunken/50",
            tab === "kehadiran" && status === "sedang_aktif" && "ring-2 ring-primary/40",
          )}
        >
          <p className="flex items-center gap-2 text-sm font-medium text-text-muted">
            <span
              aria-hidden
              className={`size-2.5 rounded-full ${ringkasan.sedang_aktif > 0 ? "bg-success" : "bg-border-strong"}`}
            />
            Sedang aktif
          </p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{ringkasan.sedang_aktif}</p>
          <p className="mt-0.5 text-sm text-text-muted">Aktif &le; 3 menit terakhir</p>
        </button>

        <button
          type="button"
          onClick={() => toggleKartuStatus("baru_login")}
          aria-pressed={tab === "kehadiran" && status === "baru_login"}
          className={cx(
            "rounded-card bg-surface p-4 text-left transition-shadow hover:bg-surface-sunken/50",
            tab === "kehadiran" && status === "baru_login" && "ring-2 ring-primary/40",
          )}
        >
          <p className="text-sm font-medium text-text-muted">Aktif 24 jam terakhir</p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{ringkasan.baru_login_24j}</p>
          <p className="mt-0.5 text-sm text-text-muted">Sesi masuk masih terbuka</p>
        </button>

        <button
          type="button"
          onClick={() => toggleKartuStatus("belum_pernah")}
          aria-pressed={tab === "kehadiran" && status === "belum_pernah"}
          className={cx(
            "rounded-card bg-surface p-4 text-left transition-shadow hover:bg-surface-sunken/50",
            tab === "kehadiran" && status === "belum_pernah" && "ring-2 ring-primary/40",
          )}
        >
          <p className="text-sm font-medium text-text-muted">Belum pernah login</p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{ringkasan.belum_pernah_login}</p>
          <p className="mt-0.5 text-sm text-text-muted">Akun belum masuk sesi web</p>
        </button>

        <button
          type="button"
          onClick={resetSemuaFilter}
          aria-pressed={kartuAktifDefault}
          className={cx(
            "rounded-card bg-surface p-4 text-left transition-shadow hover:bg-surface-sunken/50",
            kartuAktifDefault && "ring-2 ring-primary/40",
          )}
        >
          <p className="text-sm font-medium text-text-muted">Total akun user</p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{ringkasan.total_user}</p>
          <p className="mt-0.5 text-sm text-text-muted">{ringkasan.total_event_log} log tercatat</p>
        </button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Bagian log user"
          className="grid w-full grid-cols-2 gap-1 rounded-full border border-border-strong/60 bg-surface-sunken p-1 sm:inline-flex sm:w-auto"
        >
          <button
            id="tab-kehadiran"
            role="tab"
            type="button"
            aria-selected={tab === "kehadiran"}
            aria-controls="panel-kehadiran"
            onClick={() => setTab("kehadiran")}
            className={cx(
              "min-h-touch min-w-0 rounded-full px-2.5 text-center text-sm font-semibold whitespace-nowrap transition-colors sm:px-4",
              tab === "kehadiran"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-text hover:bg-surface",
            )}
          >
            <span className="sm:hidden">Kehadiran ({daftarUserTersaring.length})</span>
            <span className="hidden sm:inline">Status kehadiran ({daftarUserTersaring.length})</span>
          </button>
          <button
            id="tab-riwayat"
            role="tab"
            type="button"
            aria-selected={tab === "riwayat"}
            aria-controls="panel-riwayat"
            onClick={() => setTab("riwayat")}
            className={cx(
              "min-h-touch min-w-0 rounded-full px-2.5 text-center text-sm font-semibold whitespace-nowrap transition-colors sm:px-4",
              tab === "riwayat"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-text hover:bg-surface",
            )}
          >
            <span className="sm:hidden">Riwayat ({riwayatTersaring.length})</span>
            <span className="hidden sm:inline">Riwayat masuk &amp; keluar ({riwayatTersaring.length})</span>
          </button>
        </div>

        <div className="hidden shrink-0 sm:block">
          <Tombol
            varian="kedua"
            onClick={() => startRefresh(() => router.refresh())}
            disabled={isRefreshing}
            title="Muat ulang status kehadiran terbaru"
          >
            <RefreshCw aria-hidden className={cx("size-4", isRefreshing && "animate-spin")} />
            Segarkan
          </Tombol>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-card bg-surface p-3.5 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex items-end gap-2 sm:min-w-[200px] sm:flex-1">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <label htmlFor="cari-user-log" className="sr-only font-bold sm:not-sr-only">
              Cari nama atau email
            </label>
            <div className="relative">
              <input
                id="cari-user-log"
                type="text"
                placeholder="Cari nama atau email…"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setHalamanKehadiran(1);
                  setHalamanRiwayat(1);
                }}
                className="min-h-control w-full rounded-md border-[1.5px] border-border-strong bg-surface pl-4 pr-10 text-base text-text placeholder:text-text-muted"
              />
              {cari ? (
                <button
                  type="button"
                  onClick={() => {
                    setCari("");
                    setHalamanKehadiran(1);
                    setHalamanRiwayat(1);
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute inset-y-0 right-1.5 my-auto grid size-8 place-items-center rounded-full text-text-muted hover:bg-surface-sunken hover:text-text"
                >
                  <X aria-hidden className="size-4" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => setBukaFilterMobile((prev) => !prev)}
              aria-expanded={bukaFilterMobile}
              className={cx(
                "inline-flex min-h-control items-center gap-1.5 rounded-md border-[1.5px] border-border-strong bg-surface px-3 text-sm font-semibold text-text transition-colors hover:bg-surface-sunken",
                (bukaFilterMobile || jumlahFilterAktif > 0) && "border-primary bg-primary/5",
              )}
            >
              <SlidersHorizontal aria-hidden className="size-4" />
              <span>Filter</span>
              {jumlahFilterAktif > 0 ? (
                <span className="grid size-5 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground tabular-nums">
                  {jumlahFilterAktif}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={() => startRefresh(() => router.refresh())}
              disabled={isRefreshing}
              aria-label="Segarkan data"
              title="Muat ulang status kehadiran terbaru"
              className="grid min-h-control min-w-control place-items-center rounded-md border-[1.5px] border-border-strong bg-surface text-text transition-colors hover:bg-surface-sunken disabled:opacity-50"
            >
              <RefreshCw aria-hidden className={cx("size-4", isRefreshing && "animate-spin")} />
            </button>
          </div>
        </div>

        <div className={cx(bukaFilterMobile ? "grid grid-cols-1 gap-3 pt-1" : "hidden", "sm:contents")}>
          {tab === "kehadiran" ? (
            <Pilihan
              id="filter-kehadiran"
              label="Kehadiran"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as StatusKehadiranUser | "semua");
                setHalamanKehadiran(1);
              }}
              className="w-full sm:w-[210px]"
            >
              {OPSI_KEHADIRAN.map((o) => (
                <option key={o.nilai} value={o.nilai}>
                  {o.label}
                </option>
              ))}
            </Pilihan>
          ) : (
            <Pilihan
              id="filter-kejadian-log"
              label="Kejadian"
              value={aksi}
              onChange={(e) => {
                setAksi(e.target.value as AksiLogUser | "semua");
                setHalamanRiwayat(1);
              }}
              className="w-full sm:w-[190px]"
            >
              {OPSI_AKSI.map((o) => (
                <option key={o.nilai} value={o.nilai}>
                  {o.label}
                </option>
              ))}
            </Pilihan>
          )}

          <Pilihan
            id="filter-peran-user"
            label="Peran"
            value={peran}
            onChange={(e) => {
              setPeran(e.target.value as Peran | "semua");
              setHalamanKehadiran(1);
              setHalamanRiwayat(1);
            }}
            className="w-full sm:w-[190px]"
          >
            {OPSI_PERAN.map((o) => (
              <option key={o.nilai} value={o.nilai}>
                {o.label}
              </option>
            ))}
          </Pilihan>

          <Pilihan
            id="ukuran-halaman-log"
            label="Per halaman"
            value={String(perHalaman)}
            onChange={(e) => {
              setPerHalaman(Number(e.target.value) || 10);
              setHalamanKehadiran(1);
              setHalamanRiwayat(1);
            }}
            className="w-full sm:w-[160px]"
          >
            {OPSI_PER_HALAMAN.map((n) => (
              <option key={n} value={n}>
                {n} baris
              </option>
            ))}
          </Pilihan>
        </div>
      </div>

      {tab === "kehadiran" ? (
        <section
          id="panel-kehadiran"
          role="tabpanel"
          aria-labelledby="tab-kehadiran"
          className="flex flex-col gap-3"
        >
          {halamanUser.totalItem === 0 ? (
            <StateKosong
              judul="Tidak ada user yang cocok"
              keterangan="Coba ubah filter kehadiran, peran, atau kata kunci pencarian."
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto rounded-card bg-surface md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface-sunken text-text-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Pengguna</th>
                      <th className="px-4 py-3 font-semibold">Peran</th>
                      <th className="px-4 py-3 whitespace-nowrap font-semibold">Kehadiran</th>
                      <th className="px-4 py-3 font-semibold">Aktivitas terakhir</th>
                      <th className="px-4 py-3 font-semibold">Perangkat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {halamanUser.items.map((u) => {
                      const utama = waktuUtamaKehadiran(u);
                      return (
                        <tr key={u.id} className="align-top hover:bg-surface-sunken/50">
                          <td className="px-4 py-2.5">
                            <p className="font-semibold">{u.nama}</p>
                            <p className="text-sm break-all text-text-muted">{u.email ?? "—"}</p>
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="font-semibold">{NAMA_PERAN[u.peran]}</p>
                            <p className="text-sm text-text-muted">{LABEL_STATUS[u.status_akun]}</p>
                          </td>
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            <Lencana nada={nadaKehadiran(u.status_kehadiran)} className="whitespace-nowrap">
                              {u.status_kehadiran === "sedang_aktif" ? (
                                <span aria-hidden className="size-2 shrink-0 rounded-full bg-current" />
                              ) : null}
                              {LABEL_KEHADIRAN_USER[u.status_kehadiran]}
                            </Lencana>
                          </td>
                          <td className="px-4 py-2.5">
                            <p className="font-semibold">{formatRelatifSingkat(utama.waktu, sekarang)}</p>
                            <p className="text-sm text-text-muted">
                              {utama.label && utama.waktu
                                ? `${utama.label}: ${formatTanggalJam(utama.waktu)}`
                                : "Belum pernah masuk web"}
                            </p>
                          </td>
                          <td className="px-4 py-2.5 text-text-muted">{u.perangkat_terakhir ?? "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-border/50 rounded-card bg-surface md:hidden">
                {halamanUser.items.map((u) => {
                  const utama = waktuUtamaKehadiran(u);
                  return (
                    <div key={u.id} className="flex flex-col gap-1 px-4 py-3">
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 font-semibold">{u.nama}</p>
                        <Lencana nada={nadaKehadiran(u.status_kehadiran)} className="shrink-0 whitespace-nowrap">
                          {u.status_kehadiran === "sedang_aktif" ? (
                            <span aria-hidden className="size-2 shrink-0 rounded-full bg-current" />
                          ) : null}
                          {LABEL_KEHADIRAN_USER[u.status_kehadiran]}
                        </Lencana>
                      </div>
                      <p className="text-sm break-all text-text-muted">
                        {u.email ?? "—"} · {NAMA_PERAN[u.peran]}
                        {u.perangkat_terakhir ? ` · ${u.perangkat_terakhir}` : ""}
                      </p>
                      <p className="text-sm text-text-muted">
                        <strong className="text-text">{formatRelatifSingkat(utama.waktu, sekarang)}</strong>
                        {utama.label && utama.waktu
                          ? ` (${utama.label}: ${formatTanggalJam(utama.waktu)})`
                          : " · Belum pernah masuk web"}
                      </p>
                    </div>
                  );
                })}
              </div>

              <BarPaginasi
                halaman={halamanUser.halaman}
                totalHalaman={halamanUser.totalHalaman}
                totalItem={halamanUser.totalItem}
                dari={halamanUser.dari}
                sampai={halamanUser.sampai}
                satuan="user"
                onPindah={setHalamanKehadiran}
              />
            </>
          )}
        </section>
      ) : (
        <section
          id="panel-riwayat"
          role="tabpanel"
          aria-labelledby="tab-riwayat"
          className="flex flex-col gap-3"
        >
          {halamanLog.totalItem === 0 ? (
            <StateKosong judul="Belum ada riwayat aktivitas login pada filter ini" />
          ) : (
            <>
              <div className="hidden overflow-x-auto rounded-card bg-surface md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface-sunken text-text-muted">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Waktu (WIB)</th>
                      <th className="px-4 py-3 font-semibold">Pengguna</th>
                      <th className="px-4 py-3 font-semibold">Peran</th>
                      <th className="px-4 py-3 whitespace-nowrap font-semibold">Kejadian</th>
                      <th className="px-4 py-3 font-semibold">Perangkat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {halamanLog.items.map((l) => (
                      <tr key={l.id} className="align-top hover:bg-surface-sunken/50">
                        <td className="px-4 py-2.5 whitespace-nowrap text-text-muted">
                          <p className="font-semibold text-text">{formatRelatifSingkat(l.dibuat_pada, sekarang)}</p>
                          <p className="text-sm">{formatTanggalJam(l.dibuat_pada)}</p>
                        </td>
                        <td className="px-4 py-2.5">
                          <p className="font-semibold">{l.nama}</p>
                          <p className="text-sm break-all text-text-muted">{l.email ?? "—"}</p>
                        </td>
                        <td className="px-4 py-2.5">{NAMA_PERAN[l.peran]}</td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <Lencana nada={nadaAksi(l.aksi)} className="whitespace-nowrap">{LABEL_AKSI_USER[l.aksi]}</Lencana>
                        </td>
                        <td className="px-4 py-2.5 text-text-muted">{sumberPerangkatLog(l)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-border/50 rounded-card bg-surface md:hidden">
                {halamanLog.items.map((l) => (
                  <div key={l.id} className="flex flex-col gap-1 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 font-semibold">{l.nama}</p>
                      <Lencana nada={nadaAksi(l.aksi)} className="shrink-0 whitespace-nowrap">
                        {LABEL_AKSI_USER[l.aksi]}
                      </Lencana>
                    </div>
                    <p className="text-sm break-all text-text-muted">
                      {l.email ?? "—"} · {NAMA_PERAN[l.peran]} · {sumberPerangkatLog(l)}
                    </p>
                    <p className="text-sm text-text-muted">
                      <strong className="text-text">{formatRelatifSingkat(l.dibuat_pada, sekarang)}</strong> ·{" "}
                      {formatTanggalJam(l.dibuat_pada)}
                    </p>
                  </div>
                ))}
              </div>

              <BarPaginasi
                halaman={halamanLog.halaman}
                totalHalaman={halamanLog.totalHalaman}
                totalItem={halamanLog.totalItem}
                dari={halamanLog.dari}
                sampai={halamanLog.sampai}
                satuan="catatan"
                onPindah={setHalamanRiwayat}
              />
            </>
          )}
        </section>
      )}
    </div>
  );
}
