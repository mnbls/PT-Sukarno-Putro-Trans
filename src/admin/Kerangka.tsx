// Kerangka dashboard: menu samping, bagian atas, pemberitahuan, konfirmasi, dan penjaga perubahan yang belum disimpan.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { FotoAdmin } from '../cms/server/admin';
import { api, KonteksAlat, pasangMintaMasuk, type Alat, type Tanya } from './alat';
import { Dialog, Ikon, Tombol } from './komponen';
import { FormMasuk } from './Masuk';

const menu = [
  { id: 'dasbor', nama: 'Dashboard', href: '/admin/' },
  { id: 'beranda', nama: 'Beranda' },
  { id: 'armada', nama: 'Armada' },
  { id: 'layanan', nama: 'Layanan' },
  { id: 'profil', nama: 'Profil Perusahaan' },
  { id: 'artikel', nama: 'Artikel' },
  { id: 'kontak', nama: 'Kontak' },
  { id: 'foto', nama: 'Media Foto' },
  { id: 'pengaturan', nama: 'Pengaturan Website' },
  { id: 'pengguna', nama: 'Pengguna' },
].map((m) => ({ href: `/admin/${m.id}/`, ...m }));

interface Props {
  aktif: string;
  halaman: string;
  pengguna: { nama: string; surel: string; peran: string };
  logo: { src: string; w: number; h: number };
  foto?: FotoAdmin[];
  children: ReactNode;
}
type Kabar = { id: number; teks: string; jenis: 'baik' | 'buruk'; aksi?: { label: string; jalankan(): void } };

export function Kerangka({ aktif, halaman, pengguna, logo, foto: fotoAwal = [], children }: Props) {
  const [kabar, setKabar] = useState<Kabar[]>([]);
  const [tanya, setTanya] = useState<(Tanya & { jawab(j: 'ya' | 'tidak' | 'lain'): void }) | null>(null);
  const [masuk, setMasuk] = useState<null | (() => void)>(null);
  const [laci, setLaci] = useState(false);
  const [foto, setFoto] = useState(fotoAwal);
  const jaga: Alat['jaga'] = useRef(null);
  const nomor = useRef(0);

  const tutupKabar = useCallback((id: number) => setKabar((k) => k.filter((x) => x.id !== id)), []);
  const alat = useMemo<Alat>(
    () => ({
      kabari(teks, jenis = 'baik', aksi) {
        const id = ++nomor.current;
        setKabar((k) => [...k.filter((x) => x.jenis !== 'buruk').slice(-2), { id, teks, jenis, aksi }]);
        if (jenis === 'baik') setTimeout(() => tutupKabar(id), aksi ? 10_000 : 7_000);
      },
      tanya: (t) => new Promise((ya) => setTanya({ ...t, jawab: (j) => (setTanya(null), ya(j)) })),
      foto,
      async segarkanFoto() {
        const { daftar } = await api<{ daftar: FotoAdmin[] }>('GET', 'foto');
        setFoto(daftar);
        return daftar;
      },
      jaga,
    }),
    [foto, tutupKabar],
  );

  /** Menanyakan nasib perubahan yang belum disimpan; true bila halaman boleh ditinggalkan */
  const bolehPergi = async () => {
    if (!jaga.current) return true;
    const j = await alat.tanya({ judul: 'Perubahan belum disimpan', isi: 'Kalau halaman ini ditinggalkan sekarang, perubahan Anda tidak masuk ke website.', ya: 'Simpan dulu', lain: 'Buang perubahan', tidak: 'Tetap di halaman ini' });
    if (j === 'tidak' || (j === 'ya' && !(await jaga.current?.simpan()))) return false;
    if (j === 'lain') jaga.current?.buang();
    jaga.current = null;
    return true;
  };

  useEffect(() => {
    const pesan = sessionStorage.getItem('cms:pesan');
    if (pesan) {
      sessionStorage.removeItem('cms:pesan');
      alat.kabari(pesan);
    }
    let menunggu: Promise<void> | undefined;
    pasangMintaMasuk(() => (menunggu ??= new Promise<void>((ya) => setMasuk(() => () => (setMasuk(null), (menunggu = undefined), ya())))));

    const sebelumPergi = (e: BeforeUnloadEvent) => jaga.current && e.preventDefault();
    const klik = async (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      if (!a || !jaga.current || a.target === '_blank' || e.ctrlKey || e.metaKey || e.button || a.getAttribute('href')!.startsWith('#')) return;
      e.preventDefault();
      if (await bolehPergi()) location.href = a.href;
    };
    addEventListener('beforeunload', sebelumPergi);
    document.addEventListener('click', klik);
    return () => {
      removeEventListener('beforeunload', sebelumPergi);
      document.removeEventListener('click', klik);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const daftar = menu.filter((m) => m.id !== 'pengguna' || pengguna.peran === 'pemilik');
  const navigasi = (
    <nav aria-label="Menu pengelola">
      <ul>
        {daftar.map((m) => (
          <li key={m.id}>
            <a href={m.href} aria-current={aktif === m.id ? 'page' : undefined}>
              <Ikon nama={m.id} /> {m.nama}
            </a>
          </li>
        ))}
      </ul>
      <a className="samping__bantuan" href="/admin/bantuan/" aria-current={aktif === 'bantuan' ? 'page' : undefined}>
        <Ikon nama="bantuan" /> Panduan
      </a>
    </nav>
  );

  return (
    <KonteksAlat.Provider value={alat}>
      <a className="lompat" href="#isi">Langsung ke isi</a>
      <div className="rangka">
        <aside className={`samping ${laci ? 'samping--buka' : ''}`} id="menu-samping">
          <a className="samping__logo" href="/admin/" aria-label="Ke Dashboard">
            <img src={logo.src} width={logo.w} height={logo.h} alt="" />
          </a>
          {navigasi}
        </aside>
        {laci && <button className="samping__tirai" type="button" aria-label="Tutup menu" onClick={() => setLaci(false)} />}
        <div className="utama">
          <header className="atas">
            <Tombol rupa="sunyi" className="atas__menu" ikon={laci ? 'tutup' : 'menu'} aria-expanded={laci} aria-controls="menu-samping" onClick={() => setLaci(!laci)}>
              Menu
            </Tombol>
            <p className="atas__judul">{halaman}</p>
            <a className="tb tb--biasa atas__situs" href="/" target="_blank" rel="noopener">
              <Ikon nama="buka" /> <span>Lihat website</span>
            </a>
            <details className="akun" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.currentTarget.removeAttribute('open')}>
              <summary>
                <span className="akun__nama">{pengguna.nama}</span>
                <span className="akun__inisial" aria-hidden="true">{pengguna.nama.trim().charAt(0).toUpperCase()}</span>
                <Ikon nama="bawah" />
              </summary>
              <div className="akun__isi">
                <p>
                  <strong>{pengguna.nama}</strong>
                  {pengguna.surel}
                </p>
                <a href="/admin/akun/">Ganti kata sandi</a>
                <a
                  href="/admin/masuk/"
                  onClick={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!(await bolehPergi())) return;
                    await api('POST', 'keluar').catch(() => {});
                    location.href = '/admin/masuk/';
                  }}
                >
                  Keluar
                </a>
              </div>
            </details>
          </header>
          <main id="isi" tabIndex={-1}>{children}</main>
        </div>
      </div>

      <div className="kabar" role="status" aria-live="polite">
        {kabar.map((k) => (
          <div key={k.id} className={`kabar__satu kabar__satu--${k.jenis}`}>
            <Ikon nama={k.jenis === 'baik' ? 'cek' : 'peringatan'} />
            <p>{k.teks}</p>
            {k.aksi && (
              <button type="button" className="kabar__aksi" onClick={() => (tutupKabar(k.id), k.aksi!.jalankan())}>
                {k.aksi.label}
              </button>
            )}
            <button type="button" className="kabar__tutup" aria-label="Tutup pemberitahuan" onClick={() => tutupKabar(k.id)}>
              <Ikon nama="tutup" />
            </button>
          </div>
        ))}
      </div>

      {tanya && (
        <Dialog
          judul={tanya.judul}
          lebar="sempit"
          tutup={() => tanya.jawab('tidak')}
          aksi={
            <>
              <Tombol rupa={tanya.bahaya ? 'bahaya' : 'utama'} onClick={() => tanya.jawab('ya')}>{tanya.ya}</Tombol>
              {tanya.lain && <Tombol onClick={() => tanya.jawab('lain')}>{tanya.lain}</Tombol>}
              <Tombol onClick={() => tanya.jawab('tidak')}>{tanya.tidak ?? 'Batal'}</Tombol>
            </>
          }
        >
          {tanya.isi && <p>{tanya.isi}</p>}
        </Dialog>
      )}
      {masuk && (
        <Dialog judul="Masuk lagi" lebar="sempit" tutup={() => {}}>
          <p className="redup">Anda sudah lama tidak memakai halaman ini. Masuk lagi untuk melanjutkan; tulisan Anda masih ada.</p>
          <FormMasuk surel={pengguna.surel} berhasil={masuk} />
        </Dialog>
      )}
    </KonteksAlat.Provider>
  );
}
