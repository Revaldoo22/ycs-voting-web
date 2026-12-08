/**
 * Saklar penutupan situs. Selama `true`, sesi pendaftaran dan voting
 * dianggap ditutup: semua halaman voter tertutup overlay dan video pembuka
 * di home tidak dimuat. Ubah ke `false` untuk membuka situs lagi.
 */
export const SITE_CLOSED = true;

/**
 * Halaman yang tetap bisa dibuka selama situs ditutup. Admin masih perlu
 * masuk untuk mengelola data, dan middleware mengarahkan admin yang belum
 * login ke `/login`.
 */
const ALLOWED_PREFIXES = ["/admin", "/login"];

export function isClosedPath(pathname: string): boolean {
  if (!SITE_CLOSED) return false;
  return !ALLOWED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}
