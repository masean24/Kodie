import { describe, expect, it } from "vitest";
import { CHATBOT_LAUNCHER_CONFIG } from "@/components/chatbot/chatbot.config";
import { jawabanCadanganKiko } from "./chatbot-cadangan";

describe("jawabanCadanganKiko", () => {
  it("selalu memberi jawaban, termasuk untuk pertanyaan bebas", () => {
    expect(jawabanCadanganKiko("Apa kabar Kiko?").isi.length).toBeGreaterThan(0);
  });

  it("menjawab pertanyaan biaya dengan harga keempat program", () => {
    const j = jawabanCadanganKiko("Berapa biaya program Coding Dasar?").isi;
    expect(j).toContain("Rp225.000");
    expect(j).toContain("Rp250.000");
    expect(j).toContain("Rp350.000");
    expect(j).toContain("Rp400.000");
  });

  it("memakai jawaban pertanyaan populer bila cocok persis", () => {
    const populer = CHATBOT_LAUNCHER_CONFIG.suggestedPrompts[0];
    expect(populer).toBeTruthy();
    expect(jawabanCadanganKiko(populer!).isi).toContain("Coding Dasar");
  });

  it("tidak salah menangkap kata yang hanya mengandung huruf rp", () => {
    expect(jawabanCadanganKiko("Apakah kelasnya terpisah per jenjang?").isi).not.toContain("Biaya per paket");
  });

  it("tidak menyarankan Coding Dasar untuk SD kelas 1–4 (audit 2.4)", () => {
    for (const q of ["Anak saya kelas 3 SD, cocok ikut program apa?", "program untuk SD kelas 2", "anak TK bisa ikut?"]) {
      const j = jawabanCadanganKiko(q).isi;
      expect(j).toContain("SD kelas 2–4");
      expect(j).toContain("Kenal Komputer");
    }
    expect(jawabanCadanganKiko("anak SD kelas 6 ikut apa?").isi).toContain("Scratch");
  });

  it("mengenali Tes Minat dan Kodie Lab", () => {
    expect(jawabanCadanganKiko("tes minat itu apa").isi).toContain("12 soal");
    expect(jawabanCadanganKiko("apa itu kodie lab").isi).toContain("4 mode");
  });
});
