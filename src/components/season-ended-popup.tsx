"use client";

import * as React from "react";
import Image from "next/image";
import localFont from "next/font/local";
import { ArrowUpRight, X } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { EVENT_SITE_URL } from "@/lib/event-links";

/**
 * Huruf tulisan tangan khas situs ycs.topstar.id. Disimpan lokal, bukan
 * diambil dari Google Fonts saat build, supaya build Docker tidak gagal
 * kalau jaringannya terbatas.
 */
const caveat = localFont({
  src: "../fonts/caveat-700-latin.woff2",
  weight: "700",
  display: "swap",
});

/** Waktu terakhir ditutup, disimpan supaya jeda tetap berlaku antar refresh. */
const DISMISS_AT_KEY = "ycs.seasonEndedPopup.dismissedAt";
/** Jeda muncul lagi setelah ditutup. */
const SNOOZE_MS = 5 * 60 * 1000;
/** Jeda tampil setelah halaman dibuka, biar tidak menimpa konten. */
const SHOW_AFTER_MS = 6000;
/** Sudah membuka situs YCS: anggap pesannya sampai, jangan diganggu sehari. */
const CLICKED_SNOOZE_MS = 24 * 60 * 60 * 1000;

/**
 * Pemberitahuan bahwa season ini sudah selesai, untuk SEMUA pengunjung home.
 * Mengarahkan pengunjung ke situs utama YCS untuk memantau season berikutnya.
 *
 * Tampilannya mengikuti design token situs ycs.topstar.id ("Nusa Cerah"):
 * navy #0A2463 untuk judul, kuning sun #FFC93C untuk tombol utama, sudut
 * 28px, dan aksen tulisan tangan Caveat dengan garis bawah kuning.
 *
 * Muncul ulang setelah refresh, dengan jeda 5 menit sejak terakhir ditutup.
 * Waktu tutup disimpan di localStorage, bukan state, supaya jeda tetap
 * berlaku walau halaman di-refresh berkali-kali.
 */
export function SeasonEndedPopup() {
  const t = useTranslation("seasonEndedPopup");
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    // localStorage bisa melempar di mode privat atau saat site data diblokir,
    // jadi kegagalan baca dianggap "belum pernah ditutup".
    function msUntilAllowed() {
      let last = 0;
      try {
        last = Number(localStorage.getItem(DISMISS_AT_KEY)) || 0;
      } catch {
        last = 0;
      }
      const elapsed = Date.now() - last;
      return elapsed >= SNOOZE_MS ? 0 : SNOOZE_MS - elapsed;
    }

    const first = setTimeout(
      () => setOpen(true),
      Math.max(SHOW_AFTER_MS, msUntilAllowed()),
    );

    // Halaman yang dibiarkan terbuka: cek berkala, muncul lagi tiap 5 menit.
    const tick = setInterval(() => {
      if (msUntilAllowed() === 0) setOpen(true);
    }, 30_000);

    return () => {
      clearTimeout(first);
      clearInterval(tick);
    };
  }, []);

  /** `snoozeMs` menggeser waktu tutup ke depan untuk jeda yang lebih lama. */
  const close = React.useCallback((snoozeMs = 0) => {
    setOpen(false);
    try {
      localStorage.setItem(
        DISMISS_AT_KEY,
        String(Date.now() + Math.max(0, snoozeMs - SNOOZE_MS)),
      );
    } catch {
      // Tak apa: popup tetap tertutup sampai pengecekan berkala berikutnya.
    }
  }, []);

  // Esc menutup, kebiasaan yang diharapkan dari dialog.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="season-ended-title"
      aria-describedby="season-ended-desc"
    >
      {/* Latar gelap bernuansa navy, klik untuk menutup */}
      <button
        aria-label={t.close}
        onClick={() => close()}
        className="absolute inset-0 cursor-default bg-[#061840]/55 backdrop-blur-sm animate-in fade-in"
      />

      <div className="relative w-full max-w-sm overflow-hidden rounded-[28px] bg-white shadow-[0_8px_16px_rgb(10_36_99/0.10),0_24px_56px_rgb(10_36_99/0.18)] animate-in fade-in slide-in-from-bottom-6 duration-300 sm:max-w-md">
        {/* Foto Bali, sama dengan latar hero situs YCS */}
        <div className="relative h-40 sm:h-48">
          <Image
            src="/season/bali-ulun-danu.webp"
            alt=""
            fill
            sizes="(min-width: 640px) 448px, 384px"
            priority
            unoptimized
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A2463]/10 via-transparent to-white" />

          <div className="absolute left-4 top-4 rounded-2xl bg-white/95 px-3 py-2 shadow-[0_1px_2px_rgb(10_36_99/0.06),0_2px_8px_rgb(10_36_99/0.05)]">
            <Image
              src="/season/ycs2026-logo.webp"
              alt="YCS 2026"
              width={322}
              height={186}
              unoptimized
              className="h-8 w-auto"
            />
          </div>

          <button
            onClick={() => close()}
            aria-label={t.close}
            className="absolute right-3 top-3 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-[#0A2463] shadow-[0_1px_2px_rgb(10_36_99/0.06),0_2px_8px_rgb(10_36_99/0.05)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#2F7BFF]/35"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative px-6 pb-6 sm:px-7 sm:pb-7">
          {/* Aksen tulisan tangan, gaya "hero__script" situs YCS */}
          <p
            aria-hidden="true"
            className={`${caveat.className} absolute -top-9 right-6 -rotate-[9deg] text-[2.125rem] leading-[0.85] text-[#0A2463] [text-shadow:0_0_10px_#fff,0_0_3px_#fff]`}
          >
            {t.script}
            <span className="ml-5 mt-1 block h-2 w-16 rounded-[14px] border-b-[0.3rem] border-[#FFC93C]" />
          </p>

          <span className="inline-flex min-h-6 items-center gap-1.5 rounded-full bg-[#FFF3CC] px-2.5 text-xs font-extrabold uppercase tracking-[1.4px] text-[#8A5A00]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5B400]" />
            {t.badge}
          </span>

          <h2
            id="season-ended-title"
            className="mt-3 text-2xl font-extrabold leading-[1.875rem] tracking-[-0.5px] text-[#0A2463]"
          >
            {t.title}
          </h2>

          <div
            id="season-ended-desc"
            className="mt-2 space-y-2 text-[0.9375rem] font-medium leading-6 text-[#45506B]"
          >
            <p>{t.body}</p>
            <p>{t.followHint}</p>
          </div>

          <a
            href={EVENT_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => close(CLICKED_SNOOZE_MS)}
            className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#FFC93C] px-6 text-base font-extrabold text-[#0A2463] shadow-[0_6px_16px_rgb(245_180_0/0.35)] transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-[#F5B400] active:translate-y-px active:scale-[0.98] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#2F7BFF]/35"
          >
            {t.cta}
            <ArrowUpRight className="h-5 w-5" />
          </a>

          <button
            onClick={() => close()}
            className="mt-2 flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full text-sm font-bold text-[#45506B] transition-colors hover:text-[#0A2463]"
          >
            {t.later}
          </button>
        </div>
      </div>
    </div>
  );
}
