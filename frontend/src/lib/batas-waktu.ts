/** Selesaikan `janji` atau tolak dengan `Error("BATAS_WAKTU")` setelah `ms` milidetik. */
export function denganBatas<T>(janji: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((selesai, gagal) => {
    const t = setTimeout(() => gagal(new Error("BATAS_WAKTU")), ms);
    janji.then(
      (v) => {
        clearTimeout(t);
        selesai(v);
      },
      (e: unknown) => {
        clearTimeout(t);
        gagal(e);
      },
    );
  });
}
