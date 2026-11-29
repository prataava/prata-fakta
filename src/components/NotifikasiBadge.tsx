"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

// Lencana notifikasi di Header (Gelombang B2-D, E1).
// Membaca jumlah belum dibaca dari /api/notifikasi/jumlah saat
// mount + tiap 60 detik; 401 (belum login) / 503 (tabel belum
// ada) → tidak tampil (bukan angka palsu). Mengikuti pola
// AuthArea: semua pembacaan waktu/state di useEffect agar tidak
// menghalangi prerender shell statis (cacheComponents).
// HANYA bila ada sesi login (temuan audit 29 Nov 2026): tamu
// sebelumnya memicu fetch + 401 di konsol setiap halaman, tiap
// 60 detik, tanpa hasil — kini getSession lokal (tanpa jaringan)
// menjadi pagarnya, dan onAuthStateChange menyalakan polling
// saat pengguna masuk tanpa reload.
export default function NotifikasiBadge() {
  const [jumlah, setJumlah] = useState<number | null>(null);

  useEffect(() => {
    let batal = false;
    const supabase = createClient();
    async function muat() {
      try {
        const res = await fetch("/api/notifikasi/jumlah", {
          credentials: "same-origin",
        });
        if (!res.ok) {
          if (!batal) setJumlah(null);
          return;
        }
        const data = (await res.json()) as {
          ok?: boolean;
          belum_dibaca?: number;
        };
        if (!batal) {
          setJumlah(
            data.ok && typeof data.belum_dibaca === "number"
              ? data.belum_dibaca
              : null,
          );
        }
      } catch {
        if (!batal) setJumlah(null);
      }
    }
    let timer: ReturnType<typeof setInterval> | null = null;
    function mulai() {
      if (timer !== null) return;
      void muat();
      timer = setInterval(() => void muat(), 60_000);
    }
    function berhenti() {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
      if (!batal) setJumlah(null);
    }
    void supabase.auth.getSession().then(({ data }) => {
      if (!batal && data.session) mulai();
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_e, sesi) => {
        if (batal) return;
        if (sesi) mulai();
        else berhenti();
      },
    );
    return () => {
      batal = true;
      berhenti();
      listener.subscription.unsubscribe();
    };
  }, []);

  if (jumlah === null) return null;

  return (
    <Link
      className="tombol tombol-hantu"
      href="/saya/notifikasi"
      aria-label={
        jumlah > 0
          ? `${jumlah} notifikasi belum dibaca — buka daftar notifikasi`
          : "Notifikasi — buka daftar notifikasi"
      }
    >
      {/* Ikon lonceng = SVG Lucide Bell (UI-UX Pro Max P4: tanpa
        emoji sebagai ikon; emoji 🔔 lama diganti). aria-hidden —
        label dibaca dari aria-label tautan. */}
      <Bell size={20} aria-hidden="true" />
      {jumlah > 0 ? (
        <span
          aria-hidden="true"
          style={{
            marginLeft: 4,
            minWidth: 20,
            display: "inline-block",
            textAlign: "center",
            borderRadius: 999,
            padding: "0 6px",
            fontSize: 12,
            fontWeight: 700,
            color: "var(--accent-ink)",
            background: "var(--danger)",
          }}
        >
          {jumlah > 99 ? "99+" : jumlah}
        </span>
      ) : null}
    </Link>
  );
}
