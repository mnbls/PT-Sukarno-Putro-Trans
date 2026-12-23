// Pratinjau halaman website yang sebenarnya, dengan isian yang belum disimpan.
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Dialog, Tombol } from './komponen';

export interface IsiPratinjau {
  ganti: object;
  ke: string;
  sorot?: string;
}
const usePasang = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function Bingkai({ isi, layar }: { isi: IsiPratinjau; layar: 'komputer' | 'hp' }) {
  const nama = `pratinjau-${useId().replace(/\W/g, '')}`;
  const wadah = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [ukuran, setUkuran] = useState({ w: 0, h: 0 });
  const [memuat, setMemuat] = useState(true);
  const pertama = useRef(true);
  const kunci = JSON.stringify(isi);

  usePasang(() => {
    const ro = new ResizeObserver(([e]) => setUkuran({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wadah.current!);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    // Menunggu orang selesai mengetik sebelum memuat ulang
    const t = setTimeout(() => {
      pertama.current = false;
      setMemuat(true);
      form.current!.submit();
    }, pertama.current ? 0 : 900);
    return () => clearTimeout(t);
  }, [kunci, layar]);

  const lebar = layar === 'hp' ? 390 : 1360;
  const skala = Math.min(1, ukuran.w / lebar) || 1;
  // Bagian pembuka setinggi layar pengunjung, jadi layarnya dibuat seukuran layar sungguhan
  const layarPenuh = /^\.hero/.test(isi.sorot ?? '');
  const tinggi = layarPenuh ? (layar === 'hp' ? 780 : 850) : ukuran.h / skala;
  return (
    <div ref={wadah} className={`bingkai ${memuat ? 'bingkai--memuat' : ''}`} style={layarPenuh ? { height: tinggi * skala, flex: 'none', minHeight: 0 } : undefined}>
      <form ref={form} method="post" action="/admin/pratinjau/" target={nama} hidden>
        <input type="hidden" name="ganti" value={JSON.stringify(isi.ganti)} readOnly />
        <input type="hidden" name="ke" value={isi.ke} readOnly />
        <input type="hidden" name="sorot" value={isi.sorot ?? ''} readOnly />
      </form>
      <iframe name={nama} title="Pratinjau website" onLoad={() => !pertama.current && setMemuat(false)} style={{ width: lebar, height: tinggi, transform: `scale(${skala})`, marginLeft: Math.max(0, (ukuran.w - lebar * skala) / 2) }} />
      <p className="bingkai__memuat" role="status">{memuat ? 'Menyiapkan pratinjau…' : ''}</p>
    </div>
  );
}
function PilihLayar({ layar, ubah }: { layar: 'komputer' | 'hp'; ubah(l: 'komputer' | 'hp'): void }) {
  return (
    <div className="pilih-layar" role="group" aria-label="Lihat sebagai">
      <button type="button" aria-pressed={layar === 'komputer'} onClick={() => ubah('komputer')}>Komputer</button>
      <button type="button" aria-pressed={layar === 'hp'} onClick={() => ubah('hp')}>HP</button>
    </div>
  );
}

/** Panel di samping formulir, hanya di layar lebar */
export function PanelPratinjau({ isi, besar }: { isi: IsiPratinjau; besar(): void }) {
  const [layar, setLayar] = useState<'komputer' | 'hp'>('komputer');
  const [lebar, setLebar] = useState(false);
  useEffect(() => {
    const m = matchMedia('(min-width: 1200px)');
    const f = () => setLebar(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  if (!lebar) return null;
  return (
    <aside className="panel-pratinjau" aria-label="Pratinjau">
      <header>
        <p><strong>Pratinjau</strong> {isi.sorot && 'Bagian yang Anda ubah diberi garis biru.'}</p>
        <PilihLayar layar={layar} ubah={setLayar} />
        <Tombol rupa="sunyi" ikon="buka" hanyaIkon="Perbesar pratinjau" onClick={besar} />
      </header>
      <Bingkai isi={isi} layar={layar} />
    </aside>
  );
}
export function DialogPratinjau({ isi, tutup }: { isi: IsiPratinjau; tutup(): void }) {
  const [layar, setLayar] = useState<'komputer' | 'hp'>(() => (innerWidth < 700 ? 'hp' : 'komputer'));
  return (
    <Dialog judul="Pratinjau" lebar="penuh" kelas="dlg--pratinjau" tutup={tutup}>
      <div className="pratinjau__atas">
        <p>Seperti inilah tampilannya nanti. Perubahan ini belum masuk ke website.</p>
        <PilihLayar layar={layar} ubah={setLayar} />
      </div>
      <Bingkai isi={isi} layar={layar} />
    </Dialog>
  );
}
