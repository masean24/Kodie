import Link from "next/link";
import { cx } from "@/lib/cx";
import { ShieldCheck } from "lucide-react";
import { DeretBintang } from "@/components/ui/bintang";
import type { PengajarPublik, StatusKerja } from "@/types/database";
import { TagBidang } from "@/components/kategori";
import { Avatar } from "./avatar-pengajar";

const STATUS_KERJA: Record<StatusKerja, string> = {
  mahasiswa: "Mahasiswa",
  lulusan: "Lulusan",
  pencari_kerja: "Lulusan",
};

export function keteranganPengajar(p: PengajarPublik): string {
  return [STATUS_KERJA[p.status_kerja], p.jurusan].filter(Boolean).join(" ");
}

export { Avatar };

export function Rating({ p }: { p: PengajarPublik }) {
  if (p.rata_rata_rating === null) {
    return <p className="text-sm text-text-muted">Rating tampil setelah ada minimal 3 penilaian.</p>;
  }
  return (
    <p className="flex flex-wrap items-center gap-2 text-sm">
      <DeretBintang nilai={p.rata_rata_rating} ukuran="md" />
      <span>
        <strong className="font-bold">
          {p.rata_rata_rating.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
        </strong>{" "}
        dari 5 · {p.jumlah_rating} rating
      </span>
    </p>
  );
}

/** `ringkasPonsel`: di bawah md kartu dipadatkan (avatar di atas nama, tanpa keahlian & rating) untuk grid 2 kolom beranda. */
export function KartuPengajar({
  p,
  judulLevel = 3,
  ringkasPonsel = false,
}: {
  p: PengajarPublik;
  judulLevel?: 2 | 3;
  ringkasPonsel?: boolean;
}) {
  const Judul = judulLevel === 2 ? "h2" : "h3";
  const r = ringkasPonsel;
  return (
    <article className={cx("flex h-full flex-col gap-3 rounded-card-sm bg-surface p-6 shadow-kartu", r && "max-md:gap-2 max-md:p-3.5")}>
      <div className={cx("flex items-center gap-4", r && "max-md:flex-col max-md:items-start max-md:gap-2")}>
        <Avatar nama={p.nama} foto={p.foto_url} />
        <div className="min-w-0">
          <Judul className={cx("text-lg font-semibold leading-snug", r && "max-md:text-base")}>{p.nama}</Judul>
          <p className="mt-0.5 text-sm leading-snug text-text-muted">{keteranganPengajar(p)}</p>
        </div>
      </div>
      <p className="flex items-center gap-2 text-sm font-bold text-success">
        <ShieldCheck aria-hidden className="size-5 shrink-0" /> {r ? <><span className="md:hidden">Terverifikasi</span><span className="max-md:hidden">Terverifikasi KTP/KTM &amp; SKCK</span></> : "Terverifikasi KTP/KTM & SKCK"}
      </p>
      <ul className={cx("flex flex-wrap gap-2", r && "max-md:hidden")} aria-label="Keahlian">
        {p.keahlian.map((b) => (
          <li key={b}>
            <TagBidang bidang={b} />
          </li>
        ))}
      </ul>
      <div className={cx(r && "max-md:hidden")}>
        <Rating p={p} />
      </div>
      <Link
        href={`/pengajar/${p.slug || p.id}`}
        className="mt-auto flex min-h-touch items-center font-display font-semibold text-primary underline-offset-4 hover:underline"
      >
        Lihat profil<span className="sr-only"> {p.nama}</span>
      </Link>
    </article>
  );
}
