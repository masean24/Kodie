"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { RefreshCw, Search } from "lucide-react";
import { Input, Pilihan } from "@/components/ui/formulir";
import { Tombol } from "@/components/ui/tombol";

const OPSI_KEHADIRAN = [
  { nilai: "semua", label: "Semua status" },
  { nilai: "sedang_aktif", label: "Sedang aktif (online)" },
  { nilai: "baru_login", label: "Baru login (24 jam)" },
  { nilai: "sudah_keluar", label: "Sudah keluar" },
  { nilai: "offline", label: "Offline (> 24 jam)" },
  { nilai: "belum_pernah", label: "Belum pernah login" },
];

const OPSI_PERAN = [
  { nilai: "semua", label: "Semua peran" },
  { nilai: "orang_tua", label: "Orang tua" },
  { nilai: "siswa", label: "Siswa" },
  { nilai: "pengajar", label: "Pengajar" },
  { nilai: "admin", label: "Admin" },
];

export function FilterLogUser({
  status,
  peran,
  q,
}: {
  status: string;
  peran: string;
  q: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [cari, setCari] = useState(q);

  const terapkan = (statusBaru: string, peranBaru: string, cariBaru: string) => {
    const params = new URLSearchParams();
    if (statusBaru && statusBaru !== "semua") params.set("status", statusBaru);
    if (peranBaru && peranBaru !== "semua") params.set("peran", peranBaru);
    if (cariBaru.trim()) params.set("q", cariBaru.trim());
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        terapkan(status, peran, cari);
      }}
      className="flex flex-col gap-3 rounded-card bg-surface p-4 sm:flex-row sm:flex-wrap sm:items-end"
    >
      <div className="min-w-[200px] flex-1">
        <Input
          id="cari-user-log"
          label="Cari nama atau email"
          placeholder="Contoh: nadia atau @gmail.com"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
        />
      </div>
      <Pilihan
        id="filter-kehadiran"
        label="Kehadiran"
        value={status}
        onChange={(e) => terapkan(e.target.value, peran, cari)}
        className="w-full sm:w-[210px]"
      >
        {OPSI_KEHADIRAN.map((o) => (
          <option key={o.nilai} value={o.nilai}>
            {o.label}
          </option>
        ))}
      </Pilihan>
      <Pilihan
        id="filter-peran-user"
        label="Peran"
        value={peran}
        onChange={(e) => terapkan(status, e.target.value, cari)}
        className="w-full sm:w-[170px]"
      >
        {OPSI_PERAN.map((o) => (
          <option key={o.nilai} value={o.nilai}>
            {o.label}
          </option>
        ))}
      </Pilihan>
      <div className="flex gap-2">
        <Tombol type="submit" varian="utama" className="shrink-0">
          <Search aria-hidden className="size-4" />
          Cari
        </Tombol>
        <Tombol
          type="button"
          varian="kedua"
          onClick={() => router.refresh()}
          title="Muat ulang status kehadiran terbaru"
          className="shrink-0"
        >
          <RefreshCw aria-hidden className="size-4" />
          Segarkan
        </Tombol>
      </div>
    </form>
  );
}
