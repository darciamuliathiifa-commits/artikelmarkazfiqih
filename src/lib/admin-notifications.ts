"use client";

import { useEffect, useState } from "react";

export const ADMIN_NOTIFICATIONS_EVENT = "admin-notifications-changed";

export type AdminNotificationCounts = { questions: number; comments: number };

const POLL_INTERVAL_MS = 60_000;

async function fetchCounts(): Promise<AdminNotificationCounts | null> {
  try {
    const res = await fetch("/api/admin/notifikasi", { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    // Jaringan putus sementara — coba lagi di interval berikutnya.
    return null;
  }
}

/** Jumlah pertanyaan & komentar baru untuk badge sidebar, diperbarui berkala. */
export function useAdminNotifications(pathname: string) {
  const [counts, setCounts] = useState<AdminNotificationCounts>({
    questions: 0,
    comments: 0,
  });

  // Ambil ulang setiap pindah halaman admin, berkala, dan saat ada perubahan.
  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      fetchCounts().then((next) => {
        if (next && !cancelled) setCounts(next);
      });
    };

    refresh();
    const interval = window.setInterval(refresh, POLL_INTERVAL_MS);
    const onChange = (event: Event) => {
      const detail = (event as CustomEvent<AdminNotificationCounts>).detail;
      if (detail) setCounts(detail);
      else refresh();
    };
    window.addEventListener(ADMIN_NOTIFICATIONS_EVENT, onChange);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener(ADMIN_NOTIFICATIONS_EVENT, onChange);
    };
  }, [pathname]);

  return counts;
}

/** Dipanggil saat halaman daftar dibuka: semua item jadi "sudah dibuka". */
export async function markNotificationsRead(type: keyof AdminNotificationCounts) {
  try {
    const res = await fetch("/api/admin/notifikasi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    if (!res.ok) return;
    const counts: AdminNotificationCounts = await res.json();
    window.dispatchEvent(new CustomEvent(ADMIN_NOTIFICATIONS_EVENT, { detail: counts }));
  } catch {
    // Abaikan — badge akan diperbarui pada polling berikutnya.
  }
}
