"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { ambilPenggunaSaya } from "@/lib/api/auth";
import { batalkanBooking, buatBooking, kirimBuktiBayar, type OpsiBooking } from "@/lib/api/booking";
import { pesanError } from "@/lib/errors";
import { DASHBOARD } from "@/lib/peran";

/** Server Function untuk F6. Akses tetap dicek di lapisan data dan di backend (RLS dan RPC). */

type Hasil = { galat?: string };

export async function aksiBuatBooking(kelasId: string, siswaId: string, opsi: OpsiBooking = {}): Promise<Hasil> {
  let tujuan: string;
  const jenis = opsi.jenis === "trial" ? "trial" : "paket";
  const kodeReferral = typeof opsi.kodeReferral === "string" ? opsi.kodeReferral.slice(0, 30) : null;
  let penggunaId: string | null = null;
  try {
    const p = await ambilPenggunaSaya();
    if (!p) return { galat: pesanError("TIDAK_BERHAK") };
    penggunaId = p.id;
    const hasil = await buatBooking(kelasId, siswaId, { jenis, kodeReferral });
    tujuan = `${DASHBOARD[p.peran]}/booking/${hasil.id}`;
  } catch (e) {
    // Log server (Coolify) agar penyebab galat bisa dilacak; pengguna tetap hanya melihat pesan terpetakan.
    console.error("[aksiBuatBooking] gagal", {
      kode: e instanceof Error ? e.message : String(e),
      penyebab: e instanceof Error ? e.cause : undefined,
      penggunaId,
      kelasId,
      siswaId,
      jenis,
      denganKodeReferral: Boolean(kodeReferral),
    });
    return { galat: pesanError(e) };
  }
  redirect(tujuan);
}

export async function aksiBatalkanBooking(bookingId: string): Promise<Hasil> {
  try {
    await batalkanBooking(bookingId);
  } catch (e) {
    const kode = e instanceof Error ? e.message : "";
    return {
      galat:
        kode === "VALIDASI_GAGAL"
          ? "Booking ini tidak bisa dibatalkan lagi karena bukti bayar sudah dikirim atau statusnya sudah berubah."
          : pesanError(e),
    };
  }
  refresh();
  return {};
}

export async function aksiKirimBukti(bookingId: string, path: string): Promise<Hasil> {
  try {
    await kirimBuktiBayar(bookingId, path);
  } catch (e) {
    return { galat: pesanError(e) };
  }
  refresh();
  return {};
}
