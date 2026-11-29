"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Menu, MessageCircle } from "lucide-react";
import type { Peran } from "@/types/database";
import { AvatarKiko } from "@/components/chatbot/avatar-kiko";
import { cx } from "@/lib/cx";
import { MENU_PERAN, NAMA_WORKSPACE, type ItemMenu } from "./menu-peran";

function bukaKiko() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("kodie:buka-kiko"));
  }
}

function apakahAktif(href: string, pertamaHref: string, pathname: string) {
  return href === pertamaHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

/** Angka antrean per kolom ringkasan admin, untuk lencana di sidebar. */
export type AngkaNav = Partial<Record<NonNullable<ItemMenu["angka"]>, number>>;

/** Lencana jumlah antrean (sidebar desktop dan menu "Lainnya" ponsel). */
function LencanaAngka({ angka, className }: { angka: number; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-warning-subtle px-1.5 text-sm font-bold tabular-nums text-warning ring-1 ring-warning/25 ring-inset",
        className,
      )}
    >
      {angka}
      <span className="sr-only"> menunggu</span>
    </span>
  );
}

/** Lencana kecil di pojok ikon tab bawah ponsel; teks pembaca layar ditulis terpisah di tautannya. */
function TitikAngka({ angka }: { angka: number }) {
  return (
    <span className="absolute -top-1.5 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-warning-subtle px-1 text-sm leading-none font-bold tabular-nums text-warning ring-1 ring-warning/25 ring-inset">
      {angka}
    </span>
  );
}

function ItemDesktop({ m, aktif, angka }: { m: ItemMenu; aktif: boolean; angka?: number }) {
  return (
    <li>
      <Link
        href={m.href}
        aria-current={aktif ? "page" : undefined}
        className={cx(
          "relative flex min-h-[36px] items-center gap-2.5 rounded-[10px] px-3 py-1 text-sm leading-5 transition-colors",
          aktif ? "kodie-nav-item-aktif font-semibold" : "font-medium text-text-muted hover:bg-surface-sunken hover:text-text",
        )}
      >
        {aktif ? <span aria-hidden className="kodie-nav-indikator absolute top-2 bottom-2 left-1 w-[3.5px] rounded-full" /> : null}
        <m.ikon aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{m.label}</span>
        {angka ? <LencanaAngka angka={angka} className="ml-auto" /> : null}
      </Link>
    </li>
  );
}

function DaftarDesktop({ peran, pathname, angka }: { peran: Peran; pathname: string; angka?: AngkaNav }) {
  const items = MENU_PERAN[peran] ?? [];
  const pertamaHref = items[0]?.href ?? "";
  const daftarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const aktifEl = daftarRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    aktifEl?.scrollIntoView({ block: "nearest" });
  }, [pathname]);

  // Kelompokkan item berurutan dengan `grup` yang sama (admin); peran lain satu kelompok tanpa judul.
  const kelompok: { grup?: string; items: ItemMenu[] }[] = [];
  for (const m of items) {
    const akhir = kelompok.at(-1);
    if (akhir && akhir.grup === m.grup) akhir.items.push(m);
    else kelompok.push({ grup: m.grup, items: [m] });
  }
  return (
    <div className="flex max-h-[calc(100dvh-96px)] w-[248px] flex-col rounded-card border border-border bg-surface p-2.5 shadow-kartu">
      <div className="mb-1.5 shrink-0 border-b border-border px-3 pb-1.5">
        <p className="text-sm font-bold tracking-[0.08em] text-text-muted uppercase">Workspace</p>
        <p className="font-display text-base font-bold text-text">{NAMA_WORKSPACE[peran]}</p>
      </div>
      <div ref={daftarRef} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
        {kelompok.map((k, i) => (
          <div key={k.grup ?? i}>
            {k.grup ? <p className="px-3 pb-0.5 text-sm font-bold tracking-[0.04em] text-text-muted uppercase">{k.grup}</p> : null}
            <ul className="flex flex-col gap-0.5">
              {k.items.map((m) => (
                <ItemDesktop
                  key={m.href}
                  m={m}
                  aktif={apakahAktif(m.href, pertamaHref, pathname)}
                  angka={m.angka ? angka?.[m.angka] : undefined}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
      {peran !== "admin" ? (
        <div className="mt-2.5 shrink-0 border-t border-border pt-2.5">
          <button
            type="button"
            onClick={bukaKiko}
            className="flex min-h-[48px] w-full items-center gap-3 rounded-[10px] px-3 py-2 text-left transition-colors hover:bg-surface-sunken"
          >
            <AvatarKiko ukuran="kecil" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-base leading-tight font-bold text-text">
                Tanya Kiko AI
              </span>
              <span className="block truncate text-sm text-text-muted">Butuh bantuan di sini?</span>
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

function DaftarPonsel({ peran, pathname, angka }: { peran: Peran; pathname: string; angka?: AngkaNav }) {
  const items = MENU_PERAN[peran] ?? [];
  const pertamaHref = items[0]?.href ?? "";
  const pakaiLainnya = items.some((m) => m.utamaPonsel);
  const utama = pakaiLainnya ? items.filter((m) => m.utamaPonsel) : items;
  const lainnya = pakaiLainnya ? items.filter((m) => !m.utamaPonsel) : [];
  const lainnyaAktif = lainnya.some((m) => apakahAktif(m.href, pertamaHref, pathname));
  // Tombol "Lainnya" sengaja tanpa angka total (menjumlahkan antrean berbeda jenis membingungkan); angka ada di menunya.
  const angkaItem = (m: ItemMenu) => (m.angka ? (angka?.[m.angka] ?? 0) : 0);

  const [buka, setBuka] = useState(false);
  const akar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const klik = (e: MouseEvent) => {
      if (!akar.current?.contains(e.target as Node)) setBuka(false);
    };
    const tombol = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", klik);
    document.addEventListener("keydown", tombol);
    return () => {
      document.removeEventListener("mousedown", klik);
      document.removeEventListener("keydown", tombol);
    };
  }, [buka]);

  return (
    <div ref={akar} className="relative">
      {lainnya.length > 0 && buka ? (
        <div
          id="menu-lainnya-ponsel"
          className="absolute bottom-full right-2 mb-2 w-60 rounded-[10px] border border-border bg-surface-raised p-2 shadow-mengambang"
        >
          <ul className="flex flex-col gap-1">
            {lainnya.map((m) => {
              const aktif = apakahAktif(m.href, pertamaHref, pathname);
              const n = angkaItem(m);
              return (
                <li key={m.href}>
                  <Link
                    href={m.href}
                    aria-current={aktif ? "page" : undefined}
                    onClick={() => setBuka(false)}
                    className={cx(
                      "flex min-h-[44px] items-center gap-3 rounded-[6px] px-3 py-2 text-17 leading-[27px] transition-colors",
                      aktif ? "bg-accent-subtle font-bold text-primary-di-subtle" : "text-text hover:bg-surface-sunken",
                    )}
                  >
                    <m.ikon aria-hidden className="size-5 shrink-0" />
                    <span className="min-w-0 flex-1">{m.label}</span>
                    {n ? <LencanaAngka angka={n} /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {/* gap-1: jarak minimal 4 px antaritem; min-w-0 agar label panjang terpotong, bukan melebar ke tetangga (360 px). */}
      <ul className="grid auto-cols-fr grid-flow-col gap-1 bg-surface px-1 py-2">
        {utama.map((m) => {
          const aktif = apakahAktif(m.href, pertamaHref, pathname);
          const n = angkaItem(m);
          return (
            <li key={m.href} className="min-w-0">
              <Link
                href={m.href}
                aria-current={aktif ? "page" : undefined}
                onClick={() => setBuka(false)}
                className={cx(
                  "flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 text-sm leading-5 tracking-[0.1px]",
                  aktif ? "text-primary" : "text-text-muted",
                )}
              >
                <span
                  aria-hidden
                  className={cx("relative grid place-items-center rounded-full px-4 py-1", aktif && "bg-accent-subtle")}
                >
                  <m.ikon className="size-[22px]" />
                  {n ? <TitikAngka angka={n} /> : null}
                </span>
                <span className="max-w-full truncate">{m.labelPonsel ?? m.label}</span>
                {n ? <span className="sr-only">, {n} menunggu</span> : null}
              </Link>
            </li>
          );
        })}

        {peran !== "admin" ? (
          <li className="min-w-0">
            <button
              type="button"
              onClick={() => {
                setBuka(false);
                bukaKiko();
              }}
              className="flex min-h-[56px] w-full flex-col items-center justify-center gap-1 py-1.5 text-sm leading-5 tracking-[0.1px] text-text-muted transition-colors hover:text-primary"
            >
              <span aria-hidden className="grid place-items-center rounded-full px-4 py-1">
                <MessageCircle className="size-[22px]" />
              </span>
              <span className="max-w-full truncate">Kiko</span>
            </button>
          </li>
        ) : null}

        {lainnya.length > 0 ? (
          <li className="min-w-0">
            <button
              type="button"
              aria-expanded={buka}
              aria-controls="menu-lainnya-ponsel"
              onClick={() => setBuka((v) => !v)}
              className={cx(
                "flex min-h-[56px] w-full flex-col items-center justify-center gap-1 py-1.5 text-sm leading-5 tracking-[0.1px]",
                lainnyaAktif || buka ? "text-primary" : "text-text-muted",
              )}
            >
              <span
                aria-hidden
                className={cx(
                  "grid place-items-center rounded-full px-4 py-1",
                  (lainnyaAktif || buka) && "bg-accent-subtle",
                )}
              >
                <Menu className="size-[22px]" />
              </span>
              <span className="max-w-full truncate">Lainnya</span>
            </button>
          </li>
        ) : null}
      </ul>
    </div>
  );
}

type PropsNav = { peran: Peran; ponsel?: boolean; angka?: AngkaNav };

function Daftar(props: PropsNav & { pathname: string }) {
  return props.ponsel ? (
    <DaftarPonsel peran={props.peran} pathname={props.pathname} angka={props.angka} />
  ) : (
    <DaftarDesktop peran={props.peran} pathname={props.pathname} angka={props.angka} />
  );
}

function Aktif(props: PropsNav) {
  return <Daftar {...props} pathname={usePathname()} />;
}

/** usePathname hanya ada saat request, jadi dibungkus Suspense (Cache Components). */
export function NavPeran({ peran, ponsel, angka }: PropsNav) {
  return (
    <Suspense fallback={<Daftar peran={peran} pathname="" ponsel={ponsel} angka={angka} />}>
      <Aktif peran={peran} ponsel={ponsel} angka={angka} />
    </Suspense>
  );
}
