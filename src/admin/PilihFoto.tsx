// Memilih foto dari Media Foto atau mengunggah yang baru, di dalam satu dialog.
import { useRef, useState } from 'react';
import type { FotoAdmin } from '../cms/server/admin';
import { ukuranBerkas, unggah, useAlat } from './alat';
import { Dialog, Ikon, Tombol } from './komponen';

export const JENIS_FOTO = 'image/jpeg,image/png,image/webp,.heic,.heif';

/** Kotak unggah: tekan atau seret foto ke sini */
export function KotakUnggah({ banyak, selesai, label = 'Unggah foto dari komputer atau HP' }: { banyak?: boolean; selesai(id: string, foto: FotoAdmin[]): void; label?: string }) {
  const { kabari, segarkanFoto } = useAlat();
  const [sibuk, setSibuk] = useState('');
  const [seret, setSeret] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const proses = async (berkas: File[]) => {
    let terakhir = '';
    let jumlah = 0;
    const gagal: string[] = [];
    for (const [i, f] of (banyak ? berkas : berkas.slice(0, 1)).entries()) {
      setSibuk(berkas.length > 1 && banyak ? `Mengunggah foto ${i + 1} dari ${berkas.length}…` : 'Mengunggah foto…');
      try {
        terakhir = (await unggah(f)).id!;
        jumlah++;
      } catch (e) {
        gagal.push((e as Error).message);
      }
    }
    if (terakhir) {
      const daftar = await segarkanFoto().catch(() => []);
      if (!gagal.length) kabari(jumlah > 1 ? `${jumlah} foto berhasil diunggah.` : 'Foto berhasil diunggah.');
      selesai(terakhir, daftar);
    }
    if (gagal.length) kabari(`${jumlah ? `${jumlah} foto berhasil diunggah, ${gagal.length} gagal. ` : ''}${[...new Set(gagal)].join(' ')}`, 'buruk');
    setSibuk('');
    if (input.current) input.current.value = '';
  };
  return (
    <div
      className={`kotak-unggah ${seret ? 'kotak-unggah--seret' : ''}`}
      onDragOver={(e) => (e.preventDefault(), setSeret(true))}
      onDragLeave={() => setSeret(false)}
      onDrop={(e) => {
        e.preventDefault();
        setSeret(false);
        if (!sibuk) proses([...e.dataTransfer.files]);
      }}
    >
      <Tombol ikon="unggah" sibuk={Boolean(sibuk)} onClick={() => input.current!.click()}>{sibuk || label}</Tombol>
      <p>Format JPG, PNG, atau WebP. Foto yang besar dikecilkan otomatis.</p>
      <input ref={input} type="file" accept={JENIS_FOTO} multiple={banyak} hidden tabIndex={-1} onChange={(e) => proses([...(e.target.files ?? [])])} />
    </div>
  );
}

export function KisiFoto({ daftar, terpilih, pilih, kosong }: { daftar: FotoAdmin[]; terpilih?: string; pilih(f: FotoAdmin): void; kosong: string }) {
  if (!daftar.length) return <p className="hampa">{kosong}</p>;
  return (
    <ul className="kisi">
      {daftar.map((f) => (
        <li key={f.id}>
          <button type="button" aria-pressed={terpilih === undefined ? undefined : f.id === terpilih} onClick={() => pilih(f)}>
            <img src={f.ukuran[0][1]} alt="" loading="lazy" className={/^logo|^ikon/.test(f.id) ? 'utuh' : undefined} />
            <span className="kisi__nama">{f.nama}</span>
            <span className="kisi__info">{f.dipakai.length ? `Dipakai di ${f.dipakai.length} tempat` : 'Belum dipakai'}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
export const saringFoto = (foto: FotoAdmin[], cari: string) => {
  const kata = cari.toLowerCase().split(/\s+/).filter(Boolean);
  return foto.filter((f) => kata.every((k) => `${f.nama} ${f.alt} ${f.dipakai.join(' ')}`.toLowerCase().includes(k)));
};

export function KotakCari({ nilai, ubah, label }: { nilai: string; ubah(v: string): void; label: string }) {
  return (
    <label className="cari">
      <Ikon nama="cari" />
      <span className="sr">{label}</span>
      <input type="search" value={nilai} onChange={(e) => ubah(e.target.value)} placeholder={label} />
    </label>
  );
}

export function PilihFoto({ judul = 'Pilih foto', terpilih = '', pilih, tutup }: { judul?: string; terpilih?: string; pilih(id: string): void; tutup(): void }) {
  const { foto } = useAlat();
  const [cari, setCari] = useState('');
  return (
    <Dialog judul={judul} lebar="lebar" tutup={tutup}>
      <KotakUnggah selesai={(id) => (pilih(id), tutup())} />
      <div className="pilih-foto__atas">
        <h3>Atau pilih foto yang sudah ada</h3>
        <KotakCari nilai={cari} ubah={setCari} label="Cari nama foto" />
      </div>
      <KisiFoto daftar={saringFoto(foto, cari)} terpilih={terpilih} pilih={(f) => (pilih(f.id), tutup())} kosong={`Tidak ada foto bernama “${cari}”.`} />
    </Dialog>
  );
}

/** Isian foto di formulir: foto sekarang, nama berkas, ganti, dan hapus */
export function IsianFoto({ id, nilai, ubah, wajib, galat, label }: { id: string; nilai: string; ubah(id: string): void; wajib?: boolean; galat?: string; label: string }) {
  const { foto } = useAlat();
  const [buka, setBuka] = useState(false);
  const f = foto.find((x) => x.id === nilai);
  const logo = /logo|ikon/i.test(label);
  return (
    <div className={`foto-isian ${galat ? 'foto-isian--salah' : ''}`}>
      {f ? (
        <img className={logo ? 'utuh' : undefined} src={(f.ukuran.find(([w]) => w >= 600) ?? f.ukuran[f.ukuran.length - 1])[1]} width={f.w} height={f.h} alt={f.alt || f.nama} />
      ) : (
        <div className="foto-isian__kosong"><Ikon nama="foto" /> Belum ada foto</div>
      )}
      <div className="foto-isian__info">
        {f && (
          <p>
            <strong>{f.nama}</strong>
            <span>{f.w} × {f.h} piksel{f.besar ? ` · ${ukuranBerkas(f.besar)}` : ''}</span>
          </p>
        )}
        {f && !logo && f.w < 1000 && <p className="foto-isian__awas"><Ikon nama="peringatan" /> Foto ini kecil, jadi bisa tampak buram di layar komputer. Lebih baik pakai foto dengan lebar 1200 piksel atau lebih.</p>}
        <div className="baris-tombol">
          <Tombol id={id} ikon="foto" onClick={() => setBuka(true)} aria-describedby={`${id}-b ${id}-g`}>{f ? 'Ganti foto' : 'Pilih foto'}<span className="sr"> untuk {label}</span></Tombol>
          {f && !wajib && <Tombol rupa="sunyi" ikon="tutup" onClick={() => ubah('')}>Lepas foto</Tombol>}
        </div>
      </div>
      {buka && <PilihFoto judul={`Pilih foto: ${label}`} terpilih={nilai} pilih={ubah} tutup={() => setBuka(false)} />}
    </div>
  );
}
