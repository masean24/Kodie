import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, CalendarDays, Check, Gift } from "lucide-react";
import { ambilKelas } from "@/lib/api/kelas";
import { ambilPenggunaSaya } from "@/lib/api/auth";
import { ambilPengajarPublik } from "@/lib/api/pengajar";
import { ambilProgram } from "@/lib/api/program";
import { alasanTidakBisaDipesan, jadwalSesi } from "@/lib/kelas";
import { formatJamTeks, formatRupiah, formatTanggal, namaHari } from "@/lib/format";
import { cx } from "@/lib/cx";
import { Kartu, Kerangka, Kontainer, StatusMemuat } from "@/components/ui/dasar";
import { TombolTautan, kelasTombol } from "@/components/ui/tombol";
import { TagProgram, labelJenjang, warnaProgram } from "@/components/kategori";
import { SisaKursi, judulKelas } from "@/components/kelas/kartu-kelas";
import { KartuPengajar } from "@/components/pengajar/kartu-pengajar";
import { TombolWaitlist } from "@/components/kelas/tombol-waitlist";
import { ambilWaitlistSaya } from "@/lib/api/waitlist";
import { ambilDaftarAnak } from "@/lib/api/siswa";
import { fiturLanjutan } from "@/lib/api/sumber";

export async function generateMetadata({ params }: PageProps<"/kelas/[id]">): Promise<Metadata> {
  const { id } = await params;
  const k = await ambilKelas(id);
  return k
    ? {
        title: judulKelas(k),
        description: `Jadwal, pengajar, dan sisa kursi kelas ${judulKelas(k)} di Kodie. Paket 4 sesi daring, seminggu sekali.`,
        alternates: { canonical: `/kelas/${id}` },
      }
    : { title: "Kelas tidak ditemukan" };
}

export default function HalamanDetailKelas({ params, searchParams }: PageProps<"/kelas/[id]">) {
  return (
    <Kontainer className="py-8 md:py-12">
      <Link href="/kelas" className="inline-flex min-h-touch items-center gap-2 font-display font-semibold text-primary hover:underline">
        <ArrowLeft data-kembali aria-hidden className="size-5" /> Kembali ke katalog
      </Link>
      <Suspense
        fallback={
          <div className="mt-4 grid gap-6 lg:grid-cols-[2fr_1fr]">
            <StatusMemuat label="Memuat detail kelas…" />
            <Kerangka className="h-72" />
            <Kerangka className="h-72" />
          </div>
        }
      >
        <Isi params={params} searchParams={searchParams} />
      </Suspense>
    </Kontainer>
  );
}

function jamSelesai(jamMulai: string, durasi: number) {
  const [h, m] = jamMulai.split(":").map(Number);
  const total = h * 60 + m + durasi;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}.${String(total % 60).padStart(2, "0")}`;
}

async function Isi({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  // Datang dari tombol trial beranda: pilihan trial dibawa sampai halaman pesan.
  const trial = fiturLanjutan && (await searchParams).trial === "1";
  const k = await ambilKelas(id);
  if (!k) notFound();
  const [pengajar, program] = await Promise.all([ambilPengajarPublik(k.pengajar_id), ambilProgram(k.program_slug)]);
  const alasan = alasanTidakBisaDipesan(k);
  const pengguna = await ambilPenggunaSaya();
  const pemesan: "tamu" | "orang_tua" | "siswa" | "lain" = !pengguna
    ? "tamu"
    : pengguna.peran === "orang_tua" || pengguna.peran === "siswa"
      ? pengguna.peran
      : "lain";
  const sesi = jadwalSesi(k.mulai_pada, k.jumlah_sesi);
  // Kelas terbuka yang kursinya habis: tawarkan daftar tunggu (RPC daftar_waitlist_kelas, migration 12).
  const penuh = k.status === "terbuka" && k.sisa_kursi <= 0;
  const [waitlist, anak] =
    penuh && (pemesan === "orang_tua" || pemesan === "siswa")
      ? await Promise.all([ambilWaitlistSaya(k.id), pemesan === "orang_tua" ? ambilDaftarAnak() : Promise.resolve(undefined)])
      : [null, undefined];

  return (
    <div className="mt-4 grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="flex flex-col gap-6">
        <section className={cx("rounded-card bg-gradient-to-br p-6 text-on-block md:p-10", warnaProgram(k.program_slug).blok)}>
          <TagProgram slug={k.program_slug}>
            {k.program_nama} · {labelJenjang(k.jenjang)}
          </TagProgram>
          <h1 className="mt-4 text-28 leading-[36px] font-extrabold tracking-tight sm:text-40 sm:leading-[46px] md:text-48 md:leading-[52px]">
            {judulKelas(k)}
          </h1>
          {program ? <p className="mt-4 max-w-2xl text-base leading-7 md:text-lg">{program.deskripsi}</p> : null}
        </section>

        <Kartu>
          <h2 className="text-2xl font-bold">Jadwal {k.jumlah_sesi} sesi</h2>
          <p className="mt-1 text-text-muted">
            Setiap {namaHari(k.hari_mingguan)}, {formatJamTeks(k.jam_mulai)}–{jamSelesai(k.jam_mulai, k.durasi_menit)} WIB, lewat
            Google Meet. Link kelas muncul di dashboard 15 menit sebelum mulai.
          </p>
          <ol className="mt-4 flex flex-col gap-3">
            {sesi.map((s, i) => (
              <li key={s} className="flex items-center gap-4">
                <CalendarDays aria-hidden className="size-5 shrink-0 text-primary" />
                <span className="w-16 font-bold">Sesi {i + 1}</span>
                <span>{formatTanggal(s)}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-text-muted">Tanggal sesi 2–4 bisa digeser pengajar. Perubahan akan diberitahukan.</p>
        </Kartu>

        <section aria-labelledby="judul-pengajar-kelas">
          <h2 id="judul-pengajar-kelas" className="text-2xl font-bold">
            Pengajar
          </h2>
          <div className="mt-4 max-w-sm">
            {pengajar ? (
              <KartuPengajar p={pengajar} />
            ) : (
              <p className="rounded-card-sm bg-surface p-6">{k.pengajar_nama}</p>
            )}
          </div>
        </section>
      </div>

      <aside aria-label="Harga dan pemesanan" className="lg:sticky lg:top-24">
        <Kartu className="flex flex-col gap-4">
          {trial && k.bisa_dibooking ? (
            // Mode trial (?trial=1): yang dipesan Sesi 1 gratis; harga paket tetap disebut untuk lanjutan.
            <div>
              <p className="font-display text-28 font-semibold leading-8">Rp0</p>
              <p className="text-sm text-text-muted">
                Trial gratis Sesi 1. Lanjut paket {k.jumlah_sesi} sesi {formatRupiah(k.harga_paket)}.
              </p>
            </div>
          ) : (
            <div>
              <p className="font-display text-28 font-semibold leading-8">{formatRupiah(k.harga_paket)}</p>
              <p className="text-sm text-text-muted">per paket {k.jumlah_sesi} sesi</p>
            </div>
          )}
          <SisaKursi k={k} />
          {penuh && (pemesan === "orang_tua" || pemesan === "siswa") ? (
            <TombolWaitlist
              kelasId={k.id}
              waitlist={waitlist}
              // Hanya anak yang jenjang dan kelasnya sesuai program (aturan yang sama dengan pemesanan).
              anak={anak
                ?.filter(
                  (a) =>
                    k.jenjang.includes(a.jenjang) &&
                    (program ? a.kelas >= program.kelas_min && a.kelas <= program.kelas_maks : true),
                )
                .map((a) => ({ id: a.id, nama: a.nama }))}
            />
          ) : penuh && pemesan === "tamu" ? (
            <>
              <p className="rounded-card-sm bg-surface-sunken px-4 py-3 text-sm">
                <span className="font-bold">Kelas penuh.</span> Masuk dulu untuk bergabung ke daftar tunggu dan dapat notifikasi
                saat ada kursi kosong.
              </p>
              <TombolTautan href={`/masuk?lanjut=/kelas/${k.id}`} ukuran="lg" className="w-full">
                Masuk untuk daftar tunggu
              </TombolTautan>
            </>
          ) : alasan ? (
            <p className={kelasTombol("utama", "lg", "w-full")} aria-disabled="true">
              {alasan}
            </p>
          ) : pemesan === "lain" ? (
            <>
              <p className={kelasTombol("utama", "lg", "w-full")} aria-disabled="true">
                Pesan kelas
              </p>
              <p className="text-sm text-text-muted">Pemesanan hanya untuk akun orang tua dan siswa.</p>
            </>
          ) : pemesan === "siswa" && pengguna?.status !== "aktif" ? (
            // Siswa SMP/SMA yang belum disetujui orang tua (AUD-SIS-01), sesuai janji di /siswa/persetujuan.
            <>
              <p className={kelasTombol("utama", "lg", "w-full")} aria-disabled="true">
                Menunggu persetujuan orang tua
              </p>
              <TombolTautan href="/siswa/persetujuan" varian="kedua" className="w-full">
                Kirim link persetujuan
              </TombolTautan>
            </>
          ) : (
            <TombolTautan
              href={
                pemesan === "tamu"
                  ? `/masuk?lanjut=${encodeURIComponent(`/kelas/${k.id}${trial ? "?trial=1" : ""}`)}`
                  : `${pemesan === "orang_tua" ? "/orang-tua" : "/siswa"}/booking/baru?kelas=${k.id}${trial ? "&trial=1" : ""}`
              }
              varian={trial ? "ajakan" : "utama"}
              ukuran="lg"
              className="w-full"
            >
              {trial ? "Pesan trial gratis" : "Pesan kelas"}
            </TombolTautan>
          )}
          <ul className="flex flex-col gap-2 text-sm">
            {fiturLanjutan && k.bisa_dibooking ? (
              <li className="flex gap-2 rounded-card-sm bg-accent-subtle px-3 py-2 font-bold text-text">
                <Gift aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" /> Belum yakin? Pilih trial gratis Sesi 1 saat
                memesan (sekali per anak).
              </li>
            ) : null}
            <li className="flex gap-2">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> Kursi ditahan 24 jam setelah Anda memesan.
            </li>
            <li className="flex gap-2">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> Belum dibayar dalam 24 jam? Pesanan otomatis batal
              tanpa biaya apa pun.
            </li>
            <li className="flex gap-2">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" /> Bayar lewat transfer bank atau QRIS, lalu unggah
              bukti bayar.
            </li>
          </ul>
        </Kartu>
      </aside>
    </div>
  );
}
