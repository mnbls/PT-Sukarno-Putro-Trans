// Satu pintu untuk semua halaman dashboard; datanya disiapkan src/pages/admin/[...rute].astro.
import { lazy, Suspense, type ComponentProps } from 'react';
import { bidangArtikel, bidangTruk, cariBagian, menuKonten } from '../cms/skema';
import { HalamanMenu, UbahBagian, UbahTruk } from './Bagian';
import { DaftarArmada, DaftarArtikel, DaftarPengguna, Dasbor, GantiSandi, MediaFoto } from './Daftar';
import { Kerangka } from './Kerangka';
import { HalamanMasuk, HalamanMulai } from './Masuk';

// Editor tulisan cukup besar, jadi hanya dimuat di halaman menulis artikel
const UbahArtikel = lazy(() => import('./Artikel').then((m) => ({ default: m.UbahArtikel })));

type Tanpa<T, K extends keyof T> = Omit<T, K>;
export type Tampilan =
  | { t: 'dasbor'; p: ComponentProps<typeof Dasbor> }
  | { t: 'menu'; p: { menu: string; terakhir: Record<string, string> } }
  | { t: 'bagian'; p: Tanpa<ComponentProps<typeof UbahBagian>, 'bagian' | 'menu'> & { menu: string; kunci: string } }
  | { t: 'armada'; p: Tanpa<ComponentProps<typeof DaftarArmada>, 'bagian'> }
  | { t: 'truk'; p: Tanpa<ComponentProps<typeof UbahTruk>, 'bidang'> }
  | { t: 'artikel'; p: Tanpa<ComponentProps<typeof DaftarArtikel>, 'bagian'> }
  | { t: 'tulis'; p: Tanpa<ComponentProps<typeof UbahArtikel>, 'bidang'> & { kategori: { id: string; nama: string }[] } }
  | { t: 'foto'; p: object }
  | { t: 'pengguna'; p: ComponentProps<typeof DaftarPengguna> }
  | { t: 'akun'; p: ComponentProps<typeof GantiSandi> };

const bagianMenu = (id: string) => menuKonten.find((m) => m.id === id)!;
function Isi({ tampilan: { t, p } }: { tampilan: Tampilan }) {
  // Skema (dengan pola isian) dibaca langsung di sini karena tidak bisa dikirim sebagai data
  if (t === 'dasbor') return <Dasbor {...p} />;
  if (t === 'menu') return <HalamanMenu {...p} menu={bagianMenu(p.menu)} />;
  if (t === 'bagian') return <UbahBagian {...p} menu={bagianMenu(p.menu)} bagian={cariBagian(p.kunci)!} />;
  if (t === 'armada') return <DaftarArmada {...p} bagian={bagianMenu('armada').bagian} />;
  if (t === 'truk') return <UbahTruk {...p} bidang={bidangTruk} />;
  if (t === 'artikel') return <DaftarArtikel {...p} bagian={bagianMenu('artikel').bagian} />;
  if (t === 'tulis') return <Suspense fallback={<p className="redup">Membuka halaman menulis…</p>}><UbahArtikel {...p} bidang={bidangArtikel.map((b) => (b.nama === 'kategori' ? { ...b, pilihan: p.kategori.map((k) => ({ nilai: k.id, label: k.nama })) } : b))} /></Suspense>;
  if (t === 'foto') return <MediaFoto />;
  if (t === 'pengguna') return <DaftarPengguna {...p} />;
  return <GantiSandi {...p} />;
}
export default function Admin({ kerangka, tampilan }: { kerangka: Tanpa<ComponentProps<typeof Kerangka>, 'children'>; tampilan: Tampilan }) {
  return (
    <Kerangka {...kerangka}>
      <Isi tampilan={tampilan} />
    </Kerangka>
  );
}
export { HalamanMasuk, HalamanMulai };
