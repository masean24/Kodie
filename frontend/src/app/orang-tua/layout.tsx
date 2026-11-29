import { LayoutArea } from "@/components/area/layout-area";
import type { Metadata } from "next";

/** Area login: jangan diindeks mesin pencari (AUD-NFN-02). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function LayoutOrangTua({ children }: { children: React.ReactNode }) {
  return <LayoutArea peran="orang_tua">{children}</LayoutArea>;
}
