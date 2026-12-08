"use client";

import * as React from "react";
import Image from "next/image";
import localFont from "next/font/local";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Gift } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { EVENT_SITE_URL } from "@/lib/event-links";
import { isClosedPath } from "@/lib/site-closed";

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

/**
 * Penutup seluruh situs: sesi pendaftaran dan voting YCS 2026 sudah
 * ditutup, sementara acaranya tetap berjalan di Bali. Pengunjung diarahkan ke ycs.topstar.id
 * untuk mengikuti kegiatannya.
 *
 * Sengaja tidak bisa ditutup (tanpa tombol, Esc, atau klik latar), dan
 * ikut dirender di server supaya konten di baliknya tidak sempat terlihat.
 *
 * Tampilannya mengikuti design token situs YCS ("Nusa Cerah"): navy #0A2463
 * untuk judul, kuning sun #FFC93C untuk tombol utama, sudut 28px, dan aksen
 * tulisan tangan Caveat dengan garis bawah kuning.
 */
export function RegistrationClosedOverlay() {
  const pathname = usePathname() ?? "/";
  const t = useTranslation("registrationClosed");
  const blocked = isClosedPath(pathname);

  // Kunci gulir halaman di belakang selama overlay tampil.
  React.useEffect(() => {
    if (!blocked) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prev;
    };
  }, [blocked]);

  if (!blocked) return null;

  return (
    <div
      className="fixed inset-0 z-[200] overflow-y-auto bg-[#061840]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-closed-title"
      aria-describedby="registration-closed-desc"
    >
      {/* Latar foto Bali, sama dengan hero situs YCS, diredupkan navy */}
      <div className="fixed inset-0" aria-hidden="true">
        <Image
          src="/season/bali-ulun-danu.webp"
          alt=""
          fill
          sizes="100vw"
          priority
          unoptimized
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061840]/60 via-[#0A2463]/55 to-[#061840]/80 backdrop-blur-[2px]" />
      </div>

      <div className="relative flex min-h-full items-center justify-center p-4 py-10">
        <div className="relative w-full max-w-sm overflow-hidden rounded-[28px] bg-white shadow-[0_8px_16px_rgb(10_36_99/0.10),0_24px_56px_rgb(10_36_99/0.18)] animate-in fade-in slide-in-from-bottom-6 duration-300 sm:max-w-md">
          {/* Foto Bali di kepala kartu */}
          <div className="relative h-40 sm:h-48">
            <Image
              src="/season/bali-ulun-danu.webp"
              alt=""
              fill
              sizes="(min-width: 640px) 448px, 384px"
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

            <h1
              id="registration-closed-title"
              className="mt-3 text-2xl font-extrabold leading-[1.875rem] tracking-[-0.5px] text-[#0A2463]"
            >
              {t.title}
            </h1>

            <div
              id="registration-closed-desc"
              className="mt-2 space-y-2 text-[0.9375rem] font-medium leading-6 text-[#45506B]"
            >
              <p>{t.body}</p>
              <p>{t.followHint}</p>
            </div>

            {/* Ajakan hadiah, warna sun seperti kartu promo situs YCS */}
            <div className="mt-4 flex items-start gap-3 rounded-[14px] bg-[#FFF3CC] p-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#FFC93C] text-[#0A2463]">
                <Gift className="h-5 w-5" />
              </span>
              <p className="text-sm font-semibold leading-5 text-[#0F1B3D]">
                <span className="block font-extrabold text-[#0A2463]">
                  {t.prizeTitle}
                </span>
                {t.prizeBody}
              </p>
            </div>

            <a
              href={EVENT_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[#FFC93C] px-6 text-base font-extrabold text-[#0A2463] shadow-[0_6px_16px_rgb(245_180_0/0.35)] transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-[#F5B400] active:translate-y-px active:scale-[0.98] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#2F7BFF]/35"
            >
              {t.cta}
              <ArrowUpRight className="h-5 w-5" />
            </a>

            <p className="mt-3 text-center text-xs font-semibold text-[#5F6982]">
              ycs.topstar.id
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
