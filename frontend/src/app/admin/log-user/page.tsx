import type { Metadata } from "next";
import type { AksiLogUser, Peran, StatusKehadiranUser } from "@/types/database";
import { ambilLogAktivitasUserAdmin } from "@/lib/api/admin";
import {
  formatRelatifSingkat,
  LABEL_AKSI_USER,
  LABEL_KEHADIRAN_USER,
} from "@/lib/aktivitas-user";
import { formatTanggalJam } from "@/lib/format";
import { LABEL_STATUS, NAMA_PERAN } from "@/lib/peran";
import { FilterLogUser } from "@/components/admin/filter-log-user";
import { Kartu, Lencana, StateKosong } from "@/components/ui/dasar";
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

export default async function HalamanLogUserAdmin({ searchParams }: PageProps<"/admin/log-user">) {
  const qp = await searchParams;
  const rawStatus = typeof qp.status === "string" ? qp.status : "semua";
  const rawPeran = typeof qp.peran === "string" ? qp.peran : "semua";
  const rawCari = typeof qp.q === "string" ? qp.q.trim() : "";

  const statusFilter = (STATUS_VALID as readonly string[]).includes(rawStatus)
    ? (rawStatus as StatusKehadiranUser | "semua")
    : "semua";
  const peranFilter = (PERAN_VALID as readonly string[]).includes(rawPeran)
    ? (rawPeran as Peran | "semua")
    : "semua";
  const needle = rawCari.toLowerCase();

  const data = await ambilLogAktivitasUserAdmin(80);
  const sekarang = new Date();

  const daftarUser = data.daftar_user.filter((u) => {
    if (statusFilter !== "semua" && u.status_kehadiran !== statusFilter) return false;
    if (peranFilter !== "semua" && u.peran !== peranFilter) return false;
    if (needle) {
      const cocokNama = u.nama.toLowerCase().includes(needle);
      const cocokEmail = (u.email ?? "").toLowerCase().includes(needle);
      if (!cocokNama && !cocokEmail) return false;
    }
    return true;
  });

  const riwayatLog = data.riwayat_log.filter((l) => {
    if (peranFilter !== "semua" && l.peran !== peranFilter) return false;
    if (needle) {
      const cocokNama = l.nama.toLowerCase().includes(needle);
      const cocokEmail = (l.email ?? "").toLowerCase().includes(needle);
      if (!cocokNama && !cocokEmail) return false;
    }
    return true;
  });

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

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-card bg-surface p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-text-muted">
            <span
              aria-hidden
              className={`size-2.5 rounded-full ${data.ringkasan.sedang_aktif > 0 ? "bg-success" : "bg-border-strong"}`}
            />
            Sedang aktif
          </p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{data.ringkasan.sedang_aktif}</p>
          <p className="mt-0.5 text-sm text-text-muted">Aktif &le; 3 menit terakhir</p>
        </div>
        <div className="rounded-card bg-surface p-4">
          <p className="text-sm font-medium text-text-muted">Aktif 24 jam terakhir</p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{data.ringkasan.baru_login_24j}</p>
          <p className="mt-0.5 text-sm text-text-muted">Sesi masuk masih terbuka</p>
        </div>
        <div className="rounded-card bg-surface p-4">
          <p className="text-sm font-medium text-text-muted">Belum pernah login</p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{data.ringkasan.belum_pernah_login}</p>
          <p className="mt-0.5 text-sm text-text-muted">Akun belum masuk sesi web</p>
        </div>
        <div className="rounded-card bg-surface p-4">
          <p className="text-sm font-medium text-text-muted">Total akun user</p>
          <p className="mt-1.5 font-display text-3xl font-bold tabular-nums">{data.ringkasan.total_user}</p>
          <p className="mt-0.5 text-sm text-text-muted">{data.ringkasan.total_event_log} log tercatat</p>
        </div>
      </div>

      <FilterLogUser status={statusFilter} peran={peranFilter} q={rawCari} />

      <section aria-labelledby="judul-kehadiran-user" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="judul-kehadiran-user" className="text-xl font-semibold">
            Status kehadiran user ({daftarUser.length})
          </h2>
          <span className="text-sm text-text-muted">Diurutkan dari yang paling aktif sekarang</span>
        </div>

        {daftarUser.length === 0 ? (
          <StateKosong
            judul="Tidak ada user yang cocok"
            keterangan="Coba ubah filter kehadiran, peran, atau kata kunci pencarian."
          />
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-card bg-surface md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface-sunken text-text-muted">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Pengguna</th>
                    <th className="px-5 py-3.5 font-semibold">Peran &amp; akun</th>
                    <th className="px-5 py-3.5 font-semibold">Status kehadiran</th>
                    <th className="px-5 py-3.5 font-semibold">Aktivitas &amp; login terakhir</th>
                    <th className="px-5 py-3.5 font-semibold">Perangkat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {daftarUser.map((u) => {
                    const waktuUtama = u.terakhir_aktif_pada ?? u.terakhir_login_pada ?? u.terakhir_logout_pada;
                    return (
                      <tr key={u.id} className="align-top hover:bg-surface-sunken/50">
                        <td className="px-5 py-4">
                          <p className="font-semibold">{u.nama}</p>
                          <p className="text-sm break-all text-text-muted">{u.email ?? "—"}</p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold">{NAMA_PERAN[u.peran]}</p>
                          <p className="text-sm text-text-muted">{LABEL_STATUS[u.status_akun]}</p>
                        </td>
                        <td className="px-5 py-4">
                          <Lencana nada={nadaKehadiran(u.status_kehadiran)}>
                            {u.status_kehadiran === "sedang_aktif" ? (
                              <span aria-hidden className="size-2 rounded-full bg-current" />
                            ) : null}
                            {LABEL_KEHADIRAN_USER[u.status_kehadiran]}
                          </Lencana>
                          {u.status_kehadiran === "sedang_aktif" && u.terakhir_aktif_pada ? (
                            <p className="mt-1 text-sm text-text-muted">Aktif membuka web</p>
                          ) : null}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold">{formatRelatifSingkat(waktuUtama, sekarang)}</p>
                          {u.terakhir_login_pada ? (
                            <p className="text-sm text-text-muted">
                              Masuk: {formatTanggalJam(u.terakhir_login_pada)}
                            </p>
                          ) : null}
                          {u.terakhir_logout_pada && u.status_kehadiran === "sudah_keluar" ? (
                            <p className="text-sm text-text-muted">
                              Keluar: {formatTanggalJam(u.terakhir_logout_pada)}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-5 py-4 text-text-muted">{u.perangkat_terakhir ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {daftarUser.map((u) => {
                const waktuUtama = u.terakhir_aktif_pada ?? u.terakhir_login_pada ?? u.terakhir_logout_pada;
                return (
                  <Kartu key={u.id} className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold">{u.nama}</p>
                        <p className="text-sm break-all text-text-muted">{u.email ?? "—"}</p>
                      </div>
                      <Lencana nada={nadaKehadiran(u.status_kehadiran)}>
                        {LABEL_KEHADIRAN_USER[u.status_kehadiran]}
                      </Lencana>
                    </div>
                    <p className="text-sm text-text-muted">
                      {NAMA_PERAN[u.peran]} · {LABEL_STATUS[u.status_akun]}
                      {u.perangkat_terakhir ? ` · ${u.perangkat_terakhir}` : ""}
                    </p>
                    <p className="text-sm">
                      Aktivitas: <strong>{formatRelatifSingkat(waktuUtama, sekarang)}</strong>
                      {u.terakhir_login_pada ? ` (${formatTanggalJam(u.terakhir_login_pada)})` : ""}
                    </p>
                  </Kartu>
                );
              })}
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="judul-riwayat-login" className="flex flex-col gap-3">
        <div>
          <h2 id="judul-riwayat-login" className="text-xl font-semibold">
            Riwayat masuk &amp; keluar terbaru ({riwayatLog.length})
          </h2>
          <p className="text-sm text-text-muted">Catatan kejadian login, pendaftaran sesi baru, dan logout.</p>
        </div>

        {riwayatLog.length === 0 ? (
          <StateKosong judul="Belum ada riwayat aktivitas login pada filter ini" />
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-card bg-surface md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface-sunken text-text-muted">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Waktu (WIB)</th>
                    <th className="px-5 py-3.5 font-semibold">Pengguna</th>
                    <th className="px-5 py-3.5 font-semibold">Peran</th>
                    <th className="px-5 py-3.5 font-semibold">Kejadian</th>
                    <th className="px-5 py-3.5 font-semibold">Perangkat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {riwayatLog.map((l) => (
                    <tr key={l.id} className="align-top hover:bg-surface-sunken/50">
                      <td className="px-5 py-4 whitespace-nowrap text-text-muted">
                        <p className="font-semibold text-text">{formatRelatifSingkat(l.dibuat_pada, sekarang)}</p>
                        <p className="text-sm">{formatTanggalJam(l.dibuat_pada)}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{l.nama}</p>
                        <p className="text-sm break-all text-text-muted">{l.email ?? "—"}</p>
                      </td>
                      <td className="px-5 py-4">{NAMA_PERAN[l.peran]}</td>
                      <td className="px-5 py-4">
                        <Lencana nada={nadaAksi(l.aksi)}>{LABEL_AKSI_USER[l.aksi]}</Lencana>
                      </td>
                      <td className="px-5 py-4 text-text-muted">
                        {l.perangkat ?? (l.sumber === "auth_history" ? "Riwayat sesi Auth" : "—")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {riwayatLog.map((l) => (
                <Kartu key={l.id} className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Lencana nada={nadaAksi(l.aksi)}>{LABEL_AKSI_USER[l.aksi]}</Lencana>
                    <span className="text-sm text-text-muted">{formatRelatifSingkat(l.dibuat_pada, sekarang)}</span>
                  </div>
                  <div>
                    <p className="font-semibold">{l.nama}</p>
                    <p className="text-sm break-all text-text-muted">
                      {l.email ?? "—"} · {NAMA_PERAN[l.peran]}
                    </p>
                  </div>
                  <p className="text-sm text-text-muted">
                    {formatTanggalJam(l.dibuat_pada)}
                    {l.perangkat ? ` · ${l.perangkat}` : ""}
                  </p>
                </Kartu>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
