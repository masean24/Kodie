import { describe, expect, it } from "vitest";
import {
  formatRelatifSingkat,
  hitungLogAktivitasMock,
  ringkasPerangkat,
  tentukanStatusKehadiran,
} from "./aktivitas-user";

describe("helper log & aktivitas user", () => {
  it("meringkas string User-Agent menjadi nama browser dan perangkat yang terbaca", () => {
    expect(
      ringkasPerangkat(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      ),
    ).toBe("Chrome · Windows");
    expect(
      ringkasPerangkat(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      ),
    ).toBe("Safari · iPhone");
    expect(
      ringkasPerangkat(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
      ),
    ).toBe("Edge · Windows");
    expect(ringkasPerangkat("")).toBeNull();
  });

  it("mengklasifikasikan status kehadiran user dengan tepat", () => {
    const sekarang = new Date("2026-11-29T10:00:00.000Z");

    expect(
      tentukanStatusKehadiran({
        sekarang,
        terakhirLogin: null,
        terakhirAktif: null,
        terakhirLogout: null,
      }),
    ).toBe("belum_pernah");

    expect(
      tentukanStatusKehadiran({
        sekarang,
        terakhirLogin: "2026-11-29T09:00:00.000Z",
        terakhirAktif: "2026-11-29T09:58:00.000Z",
        terakhirLogout: "2026-11-29T08:00:00.000Z",
      }),
    ).toBe("sedang_aktif");

    expect(
      tentukanStatusKehadiran({
        sekarang,
        terakhirLogin: "2026-11-29T09:59:00.000Z",
        terakhirAktif: null,
        terakhirLogout: null,
      }),
    ).toBe("baru_login");

    expect(
      tentukanStatusKehadiran({
        sekarang,
        terakhirLogin: "2026-11-29T04:00:00.000Z",
        terakhirAktif: "2026-11-29T05:00:00.000Z",
        terakhirLogout: null,
      }),
    ).toBe("baru_login");

    expect(
      tentukanStatusKehadiran({
        sekarang,
        terakhirLogin: "2026-11-29T09:00:00.000Z",
        terakhirAktif: "2026-11-29T09:30:00.000Z",
        terakhirLogout: "2026-11-29T09:45:00.000Z",
      }),
    ).toBe("sudah_keluar");

    expect(
      tentukanStatusKehadiran({
        sekarang,
        terakhirLogin: "2026-11-26T09:00:00.000Z",
        terakhirAktif: "2026-11-26T09:10:00.000Z",
        terakhirLogout: null,
      }),
    ).toBe("offline");
  });

  it("memformat waktu relatif dalam bahasa Indonesia yang singkat", () => {
    const sekarang = new Date("2026-11-29T10:00:00.000Z");
    expect(formatRelatifSingkat("2026-11-29T09:59:30.000Z", sekarang)).toBe("Baru saja");
    expect(formatRelatifSingkat("2026-11-29T09:45:00.000Z", sekarang)).toBe("15 menit lalu");
    expect(formatRelatifSingkat("2026-11-29T07:00:00.000Z", sekarang)).toBe("3 jam lalu");
    expect(formatRelatifSingkat("2026-11-27T10:00:00.000Z", sekarang)).toBe("2 hari lalu");
    expect(formatRelatifSingkat(null, sekarang)).toBe("Belum ada");
  });

  it("mengurutkan daftar user dan menyusun ringkasan di mode mock", () => {
    const sekarang = new Date("2026-11-29T10:00:00.000Z");
    const hasil = hitungLogAktivitasMock({
      sekarang,
      pengguna: [
        { id: "u-belum", peran: "siswa", nama: "Laras", no_wa: null, status: "menunggu_persetujuan", dibuat_pada: "2026-11-01T00:00:00Z" },
        { id: "u-keluar", peran: "pengajar", nama: "Bagus", no_wa: null, status: "terverifikasi", dibuat_pada: "2026-11-01T00:00:00Z" },
        { id: "u-aktif", peran: "orang_tua", nama: "Sari", no_wa: null, status: "aktif", dibuat_pada: "2026-11-01T00:00:00Z" },
      ],
      emailByUserId: {
        "u-belum": "laras@contoh.id",
        "u-keluar": "bagus@contoh.id",
        "u-aktif": "sari@contoh.id",
      },
      aktivitasByUserId: {
        "u-aktif": {
          terakhir_login_pada: "2026-11-29T09:50:00.000Z",
          terakhir_aktif_pada: "2026-11-29T09:58:00.000Z",
          terakhir_logout_pada: null,
          perangkat_terakhir: "Chrome · Windows",
        },
        "u-keluar": {
          terakhir_login_pada: "2026-11-29T08:00:00.000Z",
          terakhir_aktif_pada: "2026-11-29T08:30:00.000Z",
          terakhir_logout_pada: "2026-11-29T08:40:00.000Z",
          perangkat_terakhir: "Safari · iPhone",
        },
      },
      riwayat: [
        {
          id: "l1",
          pengguna_id: "u-aktif",
          aksi: "login",
          perangkat: "Chrome · Windows",
          sumber: "web",
          dibuat_pada: "2026-11-29T09:50:00.000Z",
        },
      ],
    });

    expect(hasil.ringkasan).toEqual({
      total_user: 3,
      sedang_aktif: 1,
      baru_login_24j: 1,
      belum_pernah_login: 1,
      total_event_log: 1,
    });
    expect(hasil.daftar_user.map((u) => u.id)).toEqual(["u-aktif", "u-keluar", "u-belum"]);
    expect(hasil.riwayat_log[0]?.email).toBe("sari@contoh.id");
  });
});
