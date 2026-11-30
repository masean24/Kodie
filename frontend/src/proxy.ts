import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Peran } from "@/types/database";
import { pakaiMock } from "@/lib/api/sumber";
import { ambilSlugPengajar } from "@/lib/api/pengajar";
import { DASHBOARD, peranArea, rutekhususTamu } from "@/lib/peran";

/**
 * Proxy (pengganti middleware.ts di Next.js 16). Tugasnya hanya pemeriksaan cepat:
 * 1. menyegarkan sesi Supabase di cookie,
 * 2. tamu yang membuka area login diarahkan ke /masuk?lanjut=…,
 * 3. pengguna yang sudah login tidak perlu membuka /masuk dan /daftar,
 * 4. tautan profil lama `/pengajar/<uuid>` dialihkan ke `/pengajar/<slug>` (query `?ref=` ikut).
 * Pemeriksaan peran yang menentukan ada di layout tiap area (lihat components/area/penjaga-area.tsx),
 * dan pengaman sebenarnya tetap RLS di backend.
 */

const COOKIE_MOCK = "kodie_mock_pengguna";

function peranMock(request: NextRequest): Peran | null | undefined {
  const nilai = request.cookies.get(COOKIE_MOCK)?.value;
  if (!nilai) return null;
  try {
    return (JSON.parse(Buffer.from(nilai, "base64url").toString("utf8")) as { peran: Peran }).peran;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  // null = tamu, undefined = login tetapi peran belum diketahui dari token
  let peran: Peran | null | undefined;

  if (pakaiMock) {
    peran = peranMock(request);
  } else {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet, headers) {
            for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
            response = NextResponse.next({ request });
            for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
            for (const [k, v] of Object.entries(headers ?? {})) response.headers.set(k, v);
          },
        },
      },
    );
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    peran = claims ? ((claims.user_metadata as { peran?: Peran } | undefined)?.peran ?? undefined) : null;
  }

  const path = request.nextUrl.pathname;
  // POST Server Action tidak dialihkan: browser mengikuti 307 dengan POST ke halaman tujuan dan aksi tidak pernah
  // selesai (tombol macet). Aksi tetap aman karena memeriksa sesi sendiri dan dijaga RLS di backend.
  const aksiServer = request.headers.has("next-action");
  const alihkan = (tujuan: URL) => {
    const r = NextResponse.redirect(tujuan);
    for (const c of response.cookies.getAll()) r.cookies.set(c);
    return r;
  };

  if (path === "/mulai") {
    if (peran) return alihkan(new URL(DASHBOARD[peran], request.url));
    if (peran === null) return alihkan(new URL("/masuk", request.url));
    return response;
  }
  if (peran === null && peranArea(path) && !aksiServer) {
    const url = new URL("/masuk", request.url);
    url.searchParams.set("lanjut", path + request.nextUrl.search);
    return alihkan(url);
  }
  if (peran && rutekhususTamu(path) && !aksiServer) {
    return alihkan(new URL(DASHBOARD[peran], request.url));
  }
  // Tautan profil lama berbasis UUID → URL slug, dengan 307 asli (redirect di dalam Suspense hanya bisa 200 + meta refresh).
  const uuidProfil = /^\/pengajar\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i.exec(path)?.[1];
  if (uuidProfil) {
    const slug = await ambilSlugPengajar(uuidProfil);
    if (slug) {
      const url = request.nextUrl.clone();
      url.pathname = `/pengajar/${slug}`;
      return alihkan(url);
    }
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/sehat|sw\\.js|site\\.webmanifest|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
