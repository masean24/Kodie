import type { Metadata } from "next";
import { Suspense } from "react";
import { ambilDaftarProgram } from "@/lib/api/program";
import { ambilPenggunaSaya } from "@/lib/api/auth";
import { Kerangka, Kontainer } from "@/components/ui/dasar";
import { HasilTes } from "@/components/tes-minat/hasil";

export const metadata: Metadata = { title: "Hasil tes minat" };

export default function HalamanHasil() {
  return (
    <Kontainer className="max-w-[784px] py-10 md:py-16">
      <Suspense fallback={<Kerangka className="h-72 rounded-card" />}>
        <Isi />
      </Suspense>
    </Kontainer>
  );
}

async function Isi() {
  const [program, pengguna] = await Promise.all([ambilDaftarProgram(), ambilPenggunaSaya()]);
  return (
    <HasilTes namaProgram={Object.fromEntries(program.map((p) => [p.slug, p.nama]))} peran={pengguna?.peran ?? null} />
  );
}
