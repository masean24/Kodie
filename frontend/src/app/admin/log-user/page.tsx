import type { Metadata } from "next";
import type { Peran, StatusKehadiranUser } from "@/types/database";
import { ambilLogAktivitasUserAdmin } from "@/lib/api/admin";
import { PanelLogUser, type TabLogUser } from "@/components/admin/panel-log-user";
import { TombolTautan } from "@/components/ui/tombol";

export const metadata: Metadata = { title: "Log & aktivitas user" };

const STATUS_VALID: readonly (StatusKehadiranUser | "semua")[] = [
  "semua",
  "sedang_aktif",
  "baru_login",
  "sudah_keluar",
  "offline",
  "belum_pernah",
];

const PERAN_VALID: readonly (Peran | "semua")[] = ["semua", "orang_tua", "siswa", "pengajar", "admin"];

export default async function HalamanLogUserAdmin({ searchParams }: PageProps<"/admin/log-user">) {
  const qp = await searchParams;
  const rawStatus = typeof qp.status === "string" ? qp.status : "semua";
  const rawPeran = typeof qp.peran === "string" ? qp.peran : "semua";
  const rawCari = typeof qp.q === "string" ? qp.q.trim() : "";
  const rawTab = typeof qp.tab === "string" ? qp.tab : "kehadiran";

  const statusFilter = (STATUS_VALID as readonly string[]).includes(rawStatus)
    ? (rawStatus as StatusKehadiranUser | "semua")
    : "semua";
  const peranFilter = (PERAN_VALID as readonly string[]).includes(rawPeran)
    ? (rawPeran as Peran | "semua")
    : "semua";
  const tabAwal: TabLogUser = rawTab === "riwayat" ? "riwayat" : "kehadiran";

  const data = await ambilLogAktivitasUserAdmin(120);
  const sekarangIso = new Date().toISOString();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-32 leading-[38px] font-extrabold md:text-40 md:leading-[46px]">
            Log &amp; aktivitas user
          </h1>
          <p className="mt-2 text-text-muted">
            Pantau user yang sedang aktif sekarang, baru-baru ini masuk, serta riwayat login dan keluar terbaru.
          </p>
        </div>
        <TombolTautan href="/admin/log" varian="kedua" className="shrink-0">
          Log aksi admin
        </TombolTautan>
      </div>

      <PanelLogUser
        ringkasan={data.ringkasan}
        daftarUser={data.daftar_user}
        riwayatLog={data.riwayat_log}
        sekarangIso={sekarangIso}
        initialStatus={statusFilter}
        initialPeran={peranFilter}
        initialCari={rawCari}
        initialTab={tabAwal}
      />
    </div>
  );
}
