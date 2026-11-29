"use client";

import { useEffect, useState } from "react";

// Tanggal hari ini (id-ID) — diisi lewat useEffect (aturan
// cacheComponents: jangan baca waktu di jalur render komponen klien).
// Disable lint set-state-in-effect sengaja: ini satu-satunya pola yang
// diizinkan Next untuk nilai waktu di Client Component.
export default function TanggalHariIni({ awalan = "" }: { awalan?: string }) {
  const [teks, setTeks] = useState<string | null>(null);
  useEffect(() => {
    // Zona waktu DIKUNCI ke Asia/Jakarta (temuan audit 29 Nov 2026):
    // tanpa timeZone, tanggal memakai zona pengunjung — di luar WIB
    // masthead bisa tertinggal satu hari dari tanggal server
    // (mis. kuis memakai WIB). Situs berita Indonesia: WIB.
    const fmt = new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTeks(fmt.format(new Date()));
  }, []);
  return (
    <span>
      {awalan}
      {teks ?? "memuat tanggal…"}
    </span>
  );
}
