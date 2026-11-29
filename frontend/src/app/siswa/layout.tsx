import { LayoutArea } from "@/components/area/layout-area";
import type { Metadata } from "next";

/** Area login: jangan diindeks mesin pencari (AUD-NFN-02). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function LayoutSiswa({ children }: { children: React.ReactNode }) {
  return <LayoutArea peran="siswa">{children}</LayoutArea>;
}
