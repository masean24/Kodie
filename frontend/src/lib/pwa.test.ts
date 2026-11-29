import { describe, expect, it } from "vitest";
import {
  apakahIos,
  apakahModeAplikasi,
  bolehTampilBannerPwa,
  normalisasiAngkaLencana,
} from "./pwa";

describe("helper PWA Kodie", () => {
  it("mendeteksi iPhone, iPad, dan iPadOS dengan tepat", () => {
    expect(
      apakahIos(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      ),
    ).toBe(true);
    expect(
      apakahIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15", 5),
    ).toBe(true);
    expect(
      apakahIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15", 0),
    ).toBe(false);
    expect(
      apakahIos("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile"),
    ).toBe(false);
    expect(apakahIos("")).toBe(false);
  });

  it("mendeteksi mode aplikasi terpasang (standalone)", () => {
    expect(apakahModeAplikasi(true, false)).toBe(true);
    expect(apakahModeAplikasi(false, true)).toBe(true);
    expect(apakahModeAplikasi(false, false)).toBe(false);
  });

  it("menormalisasi jumlah lencana notifikasi aplikasi", () => {
    expect(normalisasiAngkaLencana(5)).toBe(5);
    expect(normalisasiAngkaLencana(2.9)).toBe(2);
    expect(normalisasiAngkaLencana(0)).toBe(0);
    expect(normalisasiAngkaLencana(-3)).toBe(0);
    expect(normalisasiAngkaLencana(Number.NaN)).toBe(0);
  });

  it("hanya menampilkan banner pasang aplikasi di dashboard saat memenuhi syarat", () => {
    expect(
      bolehTampilBannerPwa({
        siap: true,
        modeAplikasi: false,
        ditutup: false,
        siapInstallNative: true,
        butuhPanduanIos: false,
      }),
    ).toBe(true);
    expect(
      bolehTampilBannerPwa({
        siap: true,
        modeAplikasi: false,
        ditutup: false,
        siapInstallNative: false,
        butuhPanduanIos: true,
      }),
    ).toBe(true);
    expect(
      bolehTampilBannerPwa({
        siap: false,
        modeAplikasi: false,
        ditutup: false,
        siapInstallNative: true,
        butuhPanduanIos: false,
      }),
    ).toBe(false);
    expect(
      bolehTampilBannerPwa({
        siap: true,
        modeAplikasi: true,
        ditutup: false,
        siapInstallNative: true,
        butuhPanduanIos: true,
      }),
    ).toBe(false);
    expect(
      bolehTampilBannerPwa({
        siap: true,
        modeAplikasi: false,
        ditutup: true,
        siapInstallNative: true,
        butuhPanduanIos: false,
      }),
    ).toBe(false);
    expect(
      bolehTampilBannerPwa({
        siap: true,
        modeAplikasi: false,
        ditutup: false,
        siapInstallNative: false,
        butuhPanduanIos: false,
      }),
    ).toBe(false);
  });
});
