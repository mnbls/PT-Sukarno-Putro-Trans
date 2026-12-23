// Halaman masuk dan pembuatan akun pertama.
import { useState, type ReactNode } from 'react';
import type { Galat } from '../cms/periksa';
import { api, GalatApi, kunciBaru, kunciLama } from './alat';
import { Tombol } from './komponen';

export function Isian({ id, label, bantuan, galat, children }: { id: string; label: string; bantuan?: string; galat?: string; children?: ReactNode }) {
  return (
    <div className={`isian ${galat ? 'isian--salah' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {bantuan && <p className="isian__bantuan" id={`${id}-b`}>{bantuan}</p>}
      {galat && <p className="isian__galat" id={`${id}-g`}>{galat}</p>}
      {children}
    </div>
  );
}
export function IsianSandi({ id, label, bantuan, galat, baru, nilai, ubah }: { id: string; label: string; bantuan?: string; galat?: string; baru?: boolean; nilai: string; ubah(v: string): void }) {
  const [lihat, setLihat] = useState(false);
  return (
    <Isian id={id} label={label} bantuan={bantuan} galat={galat}>
      <div className="sandi">
        <input id={id} type={lihat ? 'text' : 'password'} autoComplete={baru ? 'new-password' : 'current-password'} value={nilai} onChange={(e) => ubah(e.target.value)} aria-invalid={Boolean(galat)} aria-describedby={`${id}-b ${id}-g`} autoCapitalize="none" spellCheck={false} />
        <button type="button" aria-pressed={lihat} onClick={() => setLihat(!lihat)}>{lihat ? 'Sembunyikan' : 'Lihat'}</button>
      </div>
    </Isian>
  );
}

export function FormMasuk({ surel: awal = '', berhasil }: { surel?: string; berhasil(): void }) {
  const [surel, setSurel] = useState(awal);
  const [sandi, setSandi] = useState('');
  const [salah, setSalah] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const kirim = async (e: { preventDefault(): void; stopPropagation(): void }) => {
    e.preventDefault();
    e.stopPropagation();
    if (!surel.trim() || !sandi) return setSalah(!surel.trim() ? 'Email belum diisi.' : 'Kata sandi belum diisi.');
    setSibuk(true);
    try {
      await api('POST', 'masuk', { surel, kunci: await kunciLama(surel, sandi) });
      berhasil();
    } catch (g) {
      setSalah((g as Error).message);
      setSibuk(false);
    }
  };
  return (
    <form onSubmit={kirim} noValidate className="tumpuk">
      {salah && <p className="galat-atas" role="alert">{salah}</p>}
      <Isian id="surel" label="Email">
        <input id="surel" type="email" autoComplete="username" value={surel} onChange={(e) => setSurel(e.target.value)} autoCapitalize="none" />
      </Isian>
      <IsianSandi id="sandi" label="Kata sandi" nilai={sandi} ubah={setSandi} />
      <Tombol type="submit" rupa="utama" sibuk={sibuk} className="tb--lebar">{sibuk ? 'Memeriksa…' : 'Masuk'}</Tombol>
    </form>
  );
}

const Pintu = ({ judul, logo, children }: { judul: string; logo: { src: string; w: number; h: number }; children: ReactNode }) => (
  <main className="pintu">
    <div className="pintu__kotak">
      <img className="pintu__logo" src={logo.src} width={logo.w} height={logo.h} alt="" />
      <h1>{judul}</h1>
      {children}
    </div>
  </main>
);
export const HalamanMasuk = ({ ke, logo }: { ke: string; logo: { src: string; w: number; h: number } }) => (
  <Pintu judul="Kelola website" logo={logo}>
    <FormMasuk berhasil={() => (location.href = ke)} />
    <p className="redup">Lupa kata sandi? Minta pemilik website menggantinya lewat menu Pengguna.</p>
  </Pintu>
);

export function HalamanMulai({ perluKode, logo }: { perluKode: boolean; logo: { src: string; w: number; h: number } }) {
  const [d, setD] = useState({ nama: '', surel: '', sandi: '', kode: '' });
  const [galat, setGalat] = useState<Galat>({});
  const [salah, setSalah] = useState('');
  const [sibuk, setSibuk] = useState(false);
  const isi = (k: keyof typeof d) => (v: string) => setD({ ...d, [k]: v });
  return (
    <Pintu judul="Buat akun pemilik" logo={logo}>
      <p className="redup">Ini akun pertama untuk mengelola website. Setelah masuk, Anda bisa menambahkan staf lain.</p>
      <form
        noValidate
        className="tumpuk"
        onSubmit={async (e) => {
          e.preventDefault();
          setSibuk(true);
          try {
            const { sandi, ...lain } = d;
            await api('POST', 'mulai', { ...lain, ...(await kunciBaru(sandi)) });
            location.href = '/admin/';
          } catch (g) {
            setGalat((g as GalatApi).galat ?? {});
            setSalah((g as Error).message);
            setSibuk(false);
          }
        }}
      >
        {salah && <p className="galat-atas" role="alert">{salah}</p>}
        {perluKode && (
          <Isian id="kode" label="Kode aktivasi" bantuan="Kode ini diberikan oleh orang yang menyiapkan website." galat={galat.kode}>
            <input id="kode" value={d.kode} onChange={(e) => isi('kode')(e.target.value)} autoComplete="off" />
          </Isian>
        )}
        <Isian id="nama" label="Nama Anda" galat={galat.nama}>
          <input id="nama" value={d.nama} onChange={(e) => isi('nama')(e.target.value)} autoComplete="name" />
        </Isian>
        <Isian id="surel" label="Email" bantuan="Dipakai untuk masuk." galat={galat.surel}>
          <input id="surel" type="email" value={d.surel} onChange={(e) => isi('surel')(e.target.value)} autoComplete="username" autoCapitalize="none" />
        </Isian>
        <IsianSandi id="sandi" label="Kata sandi" bantuan="Paling sedikit 10 huruf atau angka. Gabungan beberapa kata paling mudah diingat." galat={galat.sandi} baru nilai={d.sandi} ubah={isi('sandi')} />
        <Tombol type="submit" rupa="utama" sibuk={sibuk} className="tb--lebar">{sibuk ? 'Menyimpan…' : 'Buat akun'}</Tombol>
      </form>
    </Pintu>
  );
}
