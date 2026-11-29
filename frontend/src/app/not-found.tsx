import { KerangkaSitus } from "@/components/situs/kerangka-situs";
import { IsiTidakDitemukan } from "@/components/situs/isi-tidak-ditemukan";
import { BarisKembali } from "@/components/situs/transisi-halaman";

/** 404 untuk URL yang tidak cocok rute mana pun: di luar layout grup, jadi kerangka & tombol kembali dipasang di sini. */
export default function TidakDitemukan() {
  return (
    <KerangkaSitus>
      <BarisKembali>
        <IsiTidakDitemukan />
      </BarisKembali>
    </KerangkaSitus>
  );
}
