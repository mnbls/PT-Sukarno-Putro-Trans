// Pengemas CSS pernah menggabungkan animation-timeline ke dalam shorthand `animation`.
// Browser menolak bentuk itu dan semua animasi gulir mati (halaman tertahan di alur kerja).
// Tulis animasi gulir sebagai longhand: animation-name, -timing-function, -fill-mode, -timeline.
import { readdirSync, readFileSync } from 'node:fs';
const rusak = readdirSync('dist', { recursive: true })
  .map((f) => `dist/${f}`)
  .filter((f) => /\.(css|html)$/.test(f)) // Astro menanam CSS kecil langsung di HTML
  .flatMap((f) => (readFileSync(f, 'utf8').match(/[;{]animation:[^;}]*(?:\s--[\w-]+|scroll\(|view\()[^;}]*/g) ?? []).map((m) => `${f}: ${m}`));
if (rusak.length) {
  console.error('Animasi gulir rusak di hasil build:\n' + rusak.join('\n'));
  process.exit(1);
}
