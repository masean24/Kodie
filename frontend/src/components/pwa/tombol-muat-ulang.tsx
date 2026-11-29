"use client";

import { RefreshCw } from "lucide-react";
import { Tombol } from "@/components/ui/tombol";

export function TombolMuatUlang() {
  return (
    <Tombol varian="utama" onClick={() => window.location.reload()}>
      <RefreshCw aria-hidden className="size-4" />
      Coba muat ulang
    </Tombol>
  );
}
