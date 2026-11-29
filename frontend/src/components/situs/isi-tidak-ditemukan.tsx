import { HalamanStatus } from "@/components/situs/halaman-status";

/**
 * Isi halaman 404 tanpa kerangka situs dan tanpa baris tombol kembali. Dipakai `not-found.tsx` di dalam
 * segmen yang layout-nya sudah memasang `KerangkaSitus` dan `template.tsx`-nya sudah memasang `BarisKembali`
 * (publik dan area peran), supaya header, footer, Kiko, dan tombol "Kembali" tidak tampil dua kali.
 * `app/not-found.tsx` (URL yang tidak cocok rute mana pun) membungkusnya dengan kerangka dan tombol kembali sendiri.
 */
export function IsiTidakDitemukan() {
  return (
    <HalamanStatus
      kode="404"
      judul="Halaman tidak ditemukan"
      keterangan="Alamatnya mungkin salah ketik, atau halamannya sudah dipindah."
    />
  );
}
