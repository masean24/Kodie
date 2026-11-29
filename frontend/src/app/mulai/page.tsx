import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ambilPenggunaSaya } from "@/lib/api/auth";
import { DASHBOARD } from "@/lib/peran";
import { Kerangka, Kontainer, StatusMemuat } from "@/components/ui/dasar";

export const metadata: Metadata = {
  title: "Membuka aplikasi",
  robots: { index: false, follow: false },
};

async function ArahkanAwal(): Promise<ReactNode> {
  await connection();
  const pengguna = await ambilPenggunaSaya();
  redirect(pengguna ? DASHBOARD[pengguna.peran] : "/masuk");
}

/**
 * Rute Smart Start untuk `start_url` PWA (`/mulai`).
 * Biasanya sudah dialihkan cepat oleh `proxy.ts`, tetapi tetap disediakan sebagai cadangan server
 * bila sesi token belum mencantumkan `user_metadata.peran`.
 */
export default function HalamanMulaiPwa() {
  return (
    <Kontainer className="grid min-h-dvh place-items-center py-12">
      <Suspense
        fallback={
          <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
            <StatusMemuat label="Membuka aplikasi Kodie…" />
            <Kerangka className="h-12 w-36 rounded-full" />
            <Kerangka className="h-40 w-full rounded-card" />
          </div>
        }
      >
        <ArahkanAwal />
      </Suspense>
    </Kontainer>
  );
}
