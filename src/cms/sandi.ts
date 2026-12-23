// Kata sandi tidak pernah dikirim ke server. Browser mengubahnya menjadi kunci lewat hitungan yang
// sengaja dibuat berat (PBKDF2), lalu server hanya menyimpan sidik kunci itu. Orang yang mencuri
// isi database tetap harus mengulang hitungan berat itu untuk setiap tebakan.
// Hitungannya di browser karena paket gratis Cloudflare hanya memberi server 10 milidetik.
const PUTARAN = 600_000;
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('');

export const garamBaru = () => hex(crypto.getRandomValues(new Uint8Array(16)));
export async function jadiKunci(sandi: string, garam: string): Promise<string> {
  const bahan = await crypto.subtle.importKey('raw', new TextEncoder().encode(sandi.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(`spt-cms:${garam}`), iterations: PUTARAN }, bahan, 256));
}
/** Garam dan kunci untuk kata sandi baru */
export async function sandiBaru(sandi: string) {
  const garam = garamBaru();
  return { garam, kunci: await jadiKunci(sandi, garam) };
}
export function periksaSandi(sandi: string): string | undefined {
  if (sandi.length < 10) return 'Kata sandi minimal 10 huruf atau angka. Gabungan beberapa kata mudah diingat dan aman.';
  if (sandi.length > 200) return 'Kata sandi terlalu panjang.';
  if (/^(.)\1+$/.test(sandi) || /^(1234567890|password|katasandi|qwertyuiop)/i.test(sandi)) return 'Kata sandi ini mudah ditebak. Pilih yang lain.';
}
