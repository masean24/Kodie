/**
 * API yang berjalan di peramban: langganan Supabase Realtime, sinyal aktivitas, dan aliran jawaban Kiko.
 * Komponen memakai fungsi di sini, bukan client Supabase langsung (aturan `frontend/CLAUDE.md`).
 *
 * - Client Supabase (±260 KB) selalu diimpor malas, supaya tidak ikut dimuat di semua halaman.
 * - Hanya dipanggil saat `pakaiMock` false. Pengganti mock (polling lewat Server Action) ada di komponen pemanggil.
 */
import type { Notifikasi } from "@/types/database";
import { parseSitasi, type PengirimPesanChat, type PesanChat, type StatusPercakapanChat } from "@/lib/chatbot";
import { denganBatas } from "@/lib/batas-waktu";
import { lemparJikaError } from "./sumber";

const muatKlien = () => import("@/lib/supabase/browser").then((m) => m.buatClientBrowser());

/** Mulai memuat client Supabase lebih awal (misalnya saat panel chat dibuka), tanpa menunggu hasilnya. */
export function pramuatKlienBrowser(): void {
  void import("@/lib/supabase/browser");
}

type BarisRealtime = Record<string, unknown>;

type Pantauan = {
  event: "INSERT" | "UPDATE" | "*";
  table: string;
  filter?: string;
  saatData: (baris: BarisRealtime) => void;
};

/** Fungsi pelepas langganan. Aman dipanggil sebelum client selesai dimuat. */
export type LepasLangganan = () => void;

/**
 * Pasang satu kanal `postgres_changes` di skema `public`.
 * Nama kanal diberi akhiran acak: `supabase.channel()` mengembalikan kanal lama bila namanya sama, dan kanal itu
 * sudah subscribe (Strict Mode memasang efek dua kali, `removeChannel` berjalan asinkron), sehingga `.on()` gagal.
 */
function pantauTabel(awalanKanal: string, pantauan: Pantauan[], saatTerhubung: (terhubung: boolean) => void): LepasLangganan {
  let batal = false;
  let lepas: LepasLangganan | null = null;
  muatKlien()
    .then((supabase) => {
      if (batal) return;
      const channel = supabase.channel(`${awalanKanal}-${crypto.randomUUID()}`);
      for (const p of pantauan) {
        channel.on(
          "postgres_changes",
          { event: p.event, schema: "public", table: p.table, filter: p.filter },
          (payload) => p.saatData(payload.new as BarisRealtime),
        );
      }
      channel.subscribe((status) => saatTerhubung(status === "SUBSCRIBED"));
      lepas = () => void supabase.removeChannel(channel);
    })
    .catch(() => saatTerhubung(false));
  return () => {
    batal = true;
    lepas?.();
  };
}

/** Ubah baris `pesan_chat` dari payload realtime menjadi `PesanChat`. Baris tidak lengkap diabaikan. */
function bacaPesanChat(baris: BarisRealtime): PesanChat | null {
  const m = baris as {
    id?: string;
    percakapan_id?: string;
    pengirim_id?: string | null;
    pengirim_peran?: PengirimPesanChat;
    isi?: unknown;
    sitasi?: unknown;
    dibuat_pada?: string;
  };
  if (!m.id || !m.percakapan_id || typeof m.isi !== "string") return null;
  return {
    id: m.id,
    percakapan_id: m.percakapan_id,
    pengirim_id: m.pengirim_id ?? null,
    pengirim_peran: m.pengirim_peran ?? "sistem",
    isi: m.isi,
    sitasi: parseSitasi(m.sitasi),
    dibuat_pada: m.dibuat_pada ?? new Date().toISOString(),
  };
}

/** Notifikasi baru milik `penggunaId` (tabel `notifikasi`, INSERT). */
export function langgananNotifikasi(
  penggunaId: string,
  saat: { baru: (n: Notifikasi) => void; terhubung: (terhubung: boolean) => void },
): LepasLangganan {
  return pantauTabel(
    `notifikasi-${penggunaId}`,
    [
      {
        event: "INSERT",
        table: "notifikasi",
        filter: `pengguna_id=eq.${penggunaId}`,
        saatData: (baris) => {
          const n = baris as unknown as Notifikasi;
          if (n?.id) saat.baru(n);
        },
      },
    ],
    saat.terhubung,
  );
}

/** Status dan pesan baru satu percakapan Kiko yang sedang ditangani admin (widget pengguna). */
export function langgananPercakapanKiko(
  percakapanId: string,
  saat: {
    status: (status: StatusPercakapanChat) => void;
    pesan: (pesan: PesanChat) => void;
    terhubung: (terhubung: boolean) => void;
  },
): LepasLangganan {
  return pantauTabel(
    `widget-chat-${percakapanId}`,
    [
      {
        event: "UPDATE",
        table: "percakapan_chat",
        filter: `id=eq.${percakapanId}`,
        saatData: (baris) => {
          const status = (baris as { status?: StatusPercakapanChat }).status;
          if (status) saat.status(status);
        },
      },
      {
        event: "INSERT",
        table: "pesan_chat",
        filter: `percakapan_id=eq.${percakapanId}`,
        saatData: (baris) => {
          const pesan = bacaPesanChat(baris);
          if (pesan) saat.pesan(pesan);
        },
      },
    ],
    saat.terhubung,
  );
}

/** Antrean live chat admin: setiap perubahan `percakapan_chat` dan setiap pesan baru di `pesan_chat`. */
export function langgananLiveChatAdmin(saat: {
  percakapanBerubah: () => void;
  pesan: (pesan: PesanChat) => void;
  terhubung: (terhubung: boolean) => void;
}): LepasLangganan {
  return pantauTabel(
    "admin-live-chat",
    [
      { event: "*", table: "percakapan_chat", saatData: saat.percakapanBerubah },
      {
        event: "INSERT",
        table: "pesan_chat",
        saatData: (baris) => {
          const pesan = bacaPesanChat(baris);
          if (pesan) saat.pesan(pesan);
        },
      },
    ],
    saat.terhubung,
  );
}

/** Sinyal "sedang aktif" pengguna yang login (RPC `catat_aktivitas_user`). */
export async function catatAktivitasAktif(perangkat: string | undefined): Promise<void> {
  const supabase = await muatKlien();
  const { error } = await supabase.rpc("catat_aktivitas_user", {
    p_aksi: "aktif",
    p_perangkat: perangkat,
    p_sumber: "web",
  });
  lemparJikaError(error);
}

/**
 * Kirim pesan ke Edge Function `chat` dan kembalikan respons aliran (streaming) apa adanya.
 * Token sesi dipakai bila ada; pencarian sesi dibatasi `batasSesiMs`, setelah itu jatuh ke anon key.
 */
export async function bukaAliranChatKiko(
  isi: Record<string, unknown>,
  opsi: { signal: AbortSignal; batasSesiMs: number },
): Promise<Response> {
  const sesi = await denganBatas(
    muatKlien().then((supabase) => supabase.auth.getSession()),
    opsi.batasSesiMs,
  ).catch(() => null);
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const token = sesi?.data.session?.access_token ?? anonKey;
  return fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL!}/functions/v1/chat`, {
    method: "POST",
    signal: opsi.signal,
    headers: {
      "Content-Type": "application/json",
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(isi),
  });
}
