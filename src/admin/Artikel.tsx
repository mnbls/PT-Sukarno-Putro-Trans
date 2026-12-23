// Halaman menulis artikel.
import { useState } from 'react';
import type { Bidang } from '../cms/skema';
import { buatSlug, periksa, type Data } from '../cms/periksa';
import { api, hariIni, pindah, useAlat } from './alat';
import { BarCadangan, DialogRiwayat, KepalaHalaman } from './Bagian';
import { HapusArtikel } from './Daftar';
import { EditorIsi } from './Editor';
import { IsianBidang, RangkumanGalat, useFormulir } from './Formulir';
import { Ikon, Tombol } from './komponen';
import { DialogPratinjau } from './Pratinjau';

interface Props {
  artikel: { id: string; status: 'draf' | 'terbit'; versi: string; data: object } | null;
  bidang: Bidang[];
  penulis: string;
  lain: { judul: string; url: string }[];
}
const utama = ['judul', 'kategori', 'foto', 'fotoKeterangan', 'ringkasan'];
const lanjutan = ['penulis', 'tanggal', 'kataKunci', 'slug', 'seoJudul', 'seoDeskripsi'];

export function UbahArtikel({ artikel, bidang, penulis, lain }: Props) {
  const alat = useAlat();
  const [status, setStatus] = useState(artikel?.status ?? 'draf');
  const [versi, setVersi] = useState(artikel?.versi);
  const [pratinjau, setPratinjau] = useState(false);
  const [riwayat, setRiwayat] = useState(false);
  const [proses, setProses] = useState<'' | 'draf' | 'terbit'>('');
  const [bukaLanjutan, setBukaLanjutan] = useState(false);
  const id = artikel?.id ?? 'baru';
  const terbit = status === 'terbit';
  const awal: Data = { ...Object.fromEntries(bidang.map((b) => [b.nama, ''])), isi: '', penulis, tanggal: hariIni(), ...artikel?.data };

  const kirim = (tujuan: 'draf' | 'terbit') => async (data: Data) => {
    const r = await api<{ id: string; versi: string; status: 'draf' | 'terbit'; data: Data }>(artikel ? 'PUT' : 'POST', artikel ? `artikel/${id}` : 'artikel', { data, status: tujuan, versi });
    if (!artikel) {
      alat.jaga.current = null;
      localStorage.removeItem('cms:cadangan:artikel.baru');
      pindah(`/admin/artikel/tulis/${r.id}/`, r.pesan);
      return null;
    }
    setVersi(r.versi);
    setStatus(r.status);
    alat.kabari(r.pesan, 'baik', r.status === 'terbit' ? { label: 'Lihat di website', jalankan: () => window.open(`/artikel/${r.data.slug}/`, '_blank', 'noopener') } : undefined);
    return r.data;
  };
  const f = useFormulir({ awal, bidang, kunci: `artikel.${id}`, simpan: kirim(status) });
  const saatDraf = bidang.map((b) => ({ ...b, wajib: b.nama === 'judul' }));
  const simpan = async (tujuan: 'draf' | 'terbit') => {
    setProses(tujuan);
    await f.jalankan(kirim(tujuan), tujuan === 'draf' ? saatDraf : bidang);
    setProses('');
  };
  const terbitkan = async () => {
    // Isian yang kurang ditunjukkan dulu, sebelum menanyakan kepastian
    if (Object.keys(periksa(bidang, f.data).galat).length) return simpan('terbit');
    const j = await alat.tanya({ judul: 'Terbitkan artikel ini?', isi: 'Setelah diterbitkan, artikel langsung bisa dibaca semua orang di website. Anda masih bisa mengubah atau menariknya kapan saja.', ya: 'Terbitkan' });
    if (j === 'ya') simpan('terbit');
  };
  const tarik = async () => {
    const j = await alat.tanya({ judul: 'Tarik artikel ke draf?', isi: 'Artikel tidak lagi tampil di website, tetapi tulisannya tetap tersimpan di sini.', ya: 'Tarik ke draf' });
    if (j === 'ya') simpan('draf');
  };

  const isian = (n: string) => {
    const b = bidang.find((x) => x.nama === n)!;
    const slugOtomatis = n === 'slug' && !f.data.slug && f.data.judul ? `Dibuat otomatis: /artikel/${buatSlug(String(f.data.judul))}/` : undefined;
    return <IsianBidang key={n} b={{ ...b, bantuan: slugOtomatis ?? (n === 'slug' ? 'Bagian belakang link artikel. Kalau diganti, link lama yang sudah dibagikan tidak berlaku lagi.' : b.bantuan) }} nilai={f.data[n]} ubah={(v) => f.ubah(n, v)} galat={f.galat} jalur={n} />;
  };
  const galatLanjutan = lanjutan.some((n) => f.galat[n]);

  return (
    <>
      <KepalaHalaman judul={artikel ? 'Ubah Artikel' : 'Tambah Artikel'} keterangan={artikel ? undefined : 'Isi dari atas ke bawah. Kalau belum selesai, simpan dulu sebagai draf.'} kembali={{ href: '/admin/artikel/', label: 'Artikel' }} />
      <form className="tulis" noValidate onSubmit={(e) => (e.preventDefault(), terbit ? simpan('terbit') : simpan('draf'))}>
        <div className="tulis__utama">
          {f.cadangan && <BarCadangan waktu={f.cadangan.waktu} pakai={f.pakaiCadangan} buang={f.buangCadangan} />}
          <RangkumanGalat galat={f.galat} />
          <div className="panel panel--isian">
            {utama.map(isian)}
            <EditorIsi nilai={String(f.data.isi ?? '')} ubah={(v) => f.ubah('isi', v)} artikel={lain} galat={f.galat.isi} />
          </div>
          <details className="panel lanjutan" open={bukaLanjutan || galatLanjutan} onToggle={(e) => setBukaLanjutan(e.currentTarget.open)}>
            <summary><Ikon nama="bawah" /> <span><strong>Pengaturan lanjutan</strong> Penulis, tanggal, kata kunci, dan tampilan di Google. Sudah terisi otomatis, jadi boleh dilewati.</span></summary>
            <div className="panel--isian">{lanjutan.map(isian)}</div>
          </details>
        </div>
        <aside className="tulis__samping" aria-label="Status artikel">
          <div className="panel">
            <p className="tulis__status"><span className={`status status--${status}`}>{terbit ? 'Terbit' : 'Draf'}</span></p>
            <p className="redup">{terbit ? 'Artikel ini bisa dibaca semua orang di website.' : artikel ? 'Hanya terlihat di sini. Belum tampil di website.' : 'Belum disimpan.'}</p>
            <div className="tulis__tombol">
              {terbit ? (
                <Tombol type="submit" rupa="utama" sibuk={proses === 'terbit'} disabled={Boolean(proses)}>{proses === 'terbit' ? 'Menyimpan…' : 'Simpan Perubahan'}</Tombol>
              ) : (
                <>
                  <Tombol rupa="utama" onClick={terbitkan} sibuk={proses === 'terbit'} disabled={Boolean(proses)}>{proses === 'terbit' ? 'Menerbitkan…' : 'Terbitkan'}</Tombol>
                  <Tombol type="submit" sibuk={proses === 'draf'} disabled={Boolean(proses)}>{proses === 'draf' ? 'Menyimpan…' : 'Simpan sebagai Draf'}</Tombol>
                </>
              )}
              <Tombol ikon="mata" onClick={() => setPratinjau(true)}>Lihat Pratinjau</Tombol>
            </div>
            <p className={`tulis__catatan ${f.berubah ? 'bar-simpan__belum' : ''}`} role="status">{f.berubah ? 'Ada perubahan yang belum disimpan' : artikel ? 'Semua perubahan sudah tersimpan' : ''}</p>
          </div>
          {artikel && (
            <div className="tulis__lain">
              {terbit && <a className="tb tb--sunyi" href={`/artikel/${f.data.slug}/`} target="_blank" rel="noopener"><Ikon nama="buka" /> Lihat di website</a>}
              {terbit && (
                <Tombol rupa="sunyi" ikon="bintang" onClick={async () => { try { alat.kabari((await api('POST', `artikel/${id}/unggulan`)).pesan); } catch (e) { alat.kabari((e as Error).message, 'buruk'); } }}>
                  Jadikan artikel utama
                </Tombol>
              )}
              <Tombol rupa="sunyi" ikon="jam" onClick={() => setRiwayat(true)}>Kembalikan versi sebelumnya</Tombol>
              {terbit && <Tombol rupa="sunyi" ikon="urung" onClick={tarik}>Tarik ke draf</Tombol>}
              <HapusArtikel id={id} judul={String(f.data.judul)} terbit={terbit} />
            </div>
          )}
        </aside>
      </form>
      {pratinjau && <DialogPratinjau isi={{ ganti: { jenis: 'artikel', id, data: f.data }, ke: '/artikel/pratinjau/' }} tutup={() => setPratinjau(false)} />}
      {riwayat && <DialogRiwayat jenis="artikel" objek={id} tutup={() => setRiwayat(false)} pakai={(d) => (f.setData((k) => ({ ...k, ...d })), alat.kabari('Versi lama sudah masuk ke formulir. Periksa dulu, lalu simpan.'))} />}
    </>
  );
}
