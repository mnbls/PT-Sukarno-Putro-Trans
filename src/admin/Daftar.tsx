// Dashboard, daftar armada, daftar artikel, media foto, pengguna, dan akun.
import { useRef, useState, type ReactNode } from 'react';
import type { Bagian } from '../cms/skema';
import type { ArtikelAdmin, FotoAdmin, ringkasan, semuaPengguna, TrukAdmin } from '../cms/server/admin';
import type { Galat } from '../cms/periksa';
import { api, GalatApi, kunciBaru, kunciLama, pindah, ukuranBerkas, unggah, useAlat, waktu } from './alat';
import { DaftarBagian, HapusTruk, KepalaHalaman } from './Bagian';
import { Dialog, Ikon, Tombol } from './komponen';
import { Isian, IsianSandi } from './Masuk';
import { JENIS_FOTO, KisiFoto, KotakCari, KotakUnggah, saringFoto } from './PilihFoto';

const gambarKecil = (foto: FotoAdmin[], id: string) => foto.find((f) => f.id === id)?.ukuran[0][1];

export function Dasbor({ nama, r }: { nama: string; r: Awaited<ReturnType<typeof ringkasan>> }) {
  const jumlah: { n: number; label: string; href: string; tambahan?: string }[] = [
    { n: r.armada, label: 'truk tampil di website', href: '/admin/armada/', tambahan: r.armadaSembunyi ? `${r.armadaSembunyi} disembunyikan` : undefined },
    { n: r.terbit, label: 'artikel terbit', href: '/admin/artikel/' },
    { n: r.draf.length, label: 'draf artikel', href: '/admin/artikel/?status=draf' },
  ];
  const cepat = [
    { ikon: 'foto', label: 'Ganti foto utama Beranda', href: '/admin/beranda/hero/' },
    { ikon: 'kontak', label: 'Ubah nomor WhatsApp', href: '/admin/kontak/info/' },
    { ikon: 'armada', label: 'Tambah armada', href: '/admin/armada/truk/baru/' },
    { ikon: 'artikel', label: 'Tulis artikel', href: '/admin/artikel/tulis/' },
    { ikon: 'layanan', label: 'Ubah informasi layanan', href: '/admin/layanan/charter/' },
  ];
  const terakhir = r.kegiatan[0];
  return (
    <>
      <KepalaHalaman judul={`Halo, ${nama}`} keterangan={terakhir ? `Website terakhir diperbarui ${waktu(terakhir.waktu)}${terakhir.oleh ? ` oleh ${terakhir.oleh}` : ''}.` : 'Dari sini Anda bisa mengubah semua tulisan dan foto di website.'} />
      <section aria-labelledby="cepat">
        <h2 id="cepat">Yang sering dikerjakan</h2>
        <ul className="cepat">
          {cepat.map((c) => <li key={c.href}><a href={c.href}><Ikon nama={c.ikon} />{c.label}</a></li>)}
        </ul>
      </section>
      <div className="dasbor">
        <section aria-labelledby="ringkas">
          <h2 id="ringkas">Isi website sekarang</h2>
          <ul className="panel jumlah">
            {jumlah.map((j) => (
              <li key={j.label}>
                <a href={j.href}><strong>{j.n}</strong> {j.label}{j.tambahan && <small>{j.tambahan}</small>}</a>
              </li>
            ))}
          </ul>
          {r.draf.length > 0 && (
            <>
              <h3>Lanjutkan menulis</h3>
              <ul className="panel daftar-tautan daftar-tautan--ringkas">
                {r.draf.slice(0, 3).map((d) => <li key={d.id}><a href={`/admin/artikel/tulis/${d.id}/`}><strong>{d.judul}</strong><Ikon nama="panah" /></a></li>)}
              </ul>
            </>
          )}
          {r.saran.length > 0 && (
            <>
              <h3>Yang masih bisa dilengkapi</h3>
              <ul className="panel daftar-tautan daftar-tautan--ringkas">
                {r.saran.map((s) => <li key={s.teks}><a href={s.href}><span>{s.teks}</span><Ikon nama="panah" /></a></li>)}
              </ul>
            </>
          )}
        </section>
        <section aria-labelledby="kegiatan">
          <h2 id="kegiatan">Aktivitas terakhir</h2>
          {r.kegiatan.length ? (
            <ol className="panel kegiatan">
              {r.kegiatan.map((k) => (
                <li key={k.id}>
                  <p><strong>{k.oleh}</strong> {k.aksi} <span>{k.judul}</span></p>
                  <time dateTime={k.waktu}>{waktu(k.waktu)}</time>
                </li>
              ))}
            </ol>
          ) : (
            <p className="panel hampa">Belum ada perubahan. Setiap perubahan yang disimpan akan tercatat di sini.</p>
          )}
        </section>
      </div>
    </>
  );
}

function BaruDihapus({ jenis, daftar }: { jenis: 'armada' | 'artikel'; daftar: { id: string; nama: string; dihapus: string }[] }) {
  const alat = useAlat();
  if (!daftar.length) return null;
  return (
    <details className="dihapus">
      <summary>Baru dihapus ({daftar.length})</summary>
      <p className="redup">Dihapus permanen setelah 30 hari.</p>
      <ul className="panel riwayat">
        {daftar.map((d) => (
          <li key={d.id}>
            <span><strong>{d.nama}</strong> dihapus {waktu(d.dihapus)}</span>
            <Tombol
              ikon="urung"
              onClick={async () => {
                try {
                  pindah(location.pathname, (await api('POST', `${jenis}/${d.id}/pulihkan`)).pesan);
                } catch (e) {
                  alat.kabari((e as Error).message, 'buruk');
                }
              }}
            >
              Kembalikan
            </Tombol>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function DaftarArmada({ truk: awal, bagian, terakhir }: { truk: TrukAdmin[]; bagian: Bagian[]; terakhir: Record<string, string> }) {
  const alat = useAlat();
  const [truk, setTruk] = useState(awal.filter((t) => !t.dihapus));
  const [sibuk, setSibuk] = useState('');
  const jalan = async (id: string, f: () => Promise<{ pesan: string }>, sesudah: () => void) => {
    setSibuk(id);
    try {
      const r = await f();
      sesudah();
      alat.kabari(r.pesan);
    } catch (e) {
      alat.kabari((e as Error).message, 'buruk');
    }
    setSibuk('');
  };
  const pindahkan = (i: number, ke: number) => {
    const baru = [...truk];
    baru.splice(ke, 0, ...baru.splice(i, 1));
    const lama = truk;
    setTruk(baru);
    jalan('urutan', () => api('POST', 'armada/urutan', { ids: baru.map((t) => t.id) }).catch((e) => (setTruk(lama), Promise.reject(e))), () => {});
  };
  return (
    <>
      <KepalaHalaman judul="Armada" keterangan="Kelola daftar truk. Data yang sama tampil di halaman Armada, halaman Beranda, dan pilihan truk di form penawaran.">
        <a className="tb tb--utama" href="/admin/armada/truk/baru/"><Ikon nama="plus" /> Tambah Armada</a>
      </KepalaHalaman>
      <h2>Daftar truk</h2>
      <p className="redup">Urutan di sini sama dengan urutan di website. Pakai tombol panah untuk memindahkan.</p>
      <ul className="panel baris-data">
        {truk.map((t, i) => (
          <li key={t.id} aria-busy={sibuk === t.id}>
            <div className="baris-data__urut">
              <Tombol rupa="sunyi" ikon="naik" hanyaIkon={`Naikkan ${t.data.nama}`} disabled={!i || Boolean(sibuk)} onClick={() => pindahkan(i, i - 1)} />
              <Tombol rupa="sunyi" ikon="turun" hanyaIkon={`Turunkan ${t.data.nama}`} disabled={i === truk.length - 1 || Boolean(sibuk)} onClick={() => pindahkan(i, i + 1)} />
            </div>
            <div className="baris-data__foto">{gambarKecil(alat.foto, t.data.foto) ? <img src={gambarKecil(alat.foto, t.data.foto)} alt="" loading="lazy" /> : <Ikon nama="armada" />}</div>
            <div className="baris-data__isi">
              <a href={`/admin/armada/truk/${t.id}/`}>{t.data.nama}</a>
              <p>{[t.data.volume && `${t.data.volume} m³`, t.data.kapasitas && `${t.data.kapasitas} ton`].filter(Boolean).join(' · ') || 'Ukuran belum diisi'}</p>
              <p>
                <span className={`status status--${t.tampil ? 'terbit' : 'sembunyi'}`}>{t.tampil ? 'Tampil di website' : 'Disembunyikan'}</span>
                {t.data.fotoContoh && <span className="redup">Masih foto contoh</span>}
              </p>
            </div>
            <div className="baris-data__aksi">
              <a className="tb tb--biasa" href={`/admin/armada/truk/${t.id}/`}><Ikon nama="ubah" /> Ubah<span className="sr"> {t.data.nama}</span></a>
              <Tombol
                sibuk={sibuk === t.id}
                onClick={() => jalan(t.id, () => api('POST', `armada/${t.id}/tampil`, { tampil: !t.tampil }), () => setTruk(truk.map((x) => (x === t ? { ...x, tampil: !x.tampil } : x))))}
              >
                {t.tampil ? 'Sembunyikan' : 'Tampilkan'}<span className="sr"> {t.data.nama}</span>
              </Tombol>
              <HapusTruk id={t.id} nama={t.data.nama} hanyaIkon selesai={(pesan) => pindah('/admin/armada/', pesan)} />
            </div>
          </li>
        ))}
      </ul>
      <BaruDihapus jenis="armada" daftar={awal.flatMap((t) => (t.dihapus ? [{ id: t.id, nama: t.data.nama, dihapus: t.dihapus }] : []))} />
      <DaftarBagian menu="armada" bagian={bagian} terakhir={terakhir} judul="Tulisan lain di halaman Armada" />
    </>
  );
}

export function DaftarArtikel({ artikel: awal, kategori, bagian, terakhir, status }: { artikel: ArtikelAdmin[]; kategori: { id: string; nama: string }[]; bagian: Bagian[]; terakhir: Record<string, string>; status: string }) {
  const alat = useAlat();
  const [saring, setSaring] = useState(status === 'draf' || status === 'terbit' ? status : '');
  const [cari, setCari] = useState('');
  const artikel = awal.filter((a) => !a.dihapus);
  const hitung = (s: string) => artikel.filter((a) => !s || a.status === s).length;
  const tampil = artikel.filter((a) => (!saring || a.status === saring) && a.data.judul.toLowerCase().includes(cari.trim().toLowerCase()));
  const unggulan = artikel.find((a) => a.unggulan) ?? artikel.find((a) => a.status === 'terbit');
  return (
    <>
      <KepalaHalaman judul="Artikel" keterangan="Tulis dan kelola artikel. Artikel yang sudah terbit tampil di halaman Artikel website; draf hanya terlihat di sini.">
        <a className="tb tb--utama" href="/admin/artikel/tulis/"><Ikon nama="plus" /> Tambah Artikel</a>
      </KepalaHalaman>
      <div className="saring">
        <div className="saring__pilihan" role="group" aria-label="Tampilkan">
          {[['', 'Semua'], ['terbit', 'Terbit'], ['draf', 'Draf']].map(([v, l]) => (
            <button key={v} type="button" aria-pressed={saring === v} onClick={() => setSaring(v)}>{l} <span>{hitung(v)}</span></button>
          ))}
        </div>
        <KotakCari nilai={cari} ubah={setCari} label="Cari judul artikel" />
      </div>
      {tampil.length ? (
        <ul className="panel baris-data">
          {tampil.map((a) => (
            <li key={a.id}>
              <div className="baris-data__foto">{gambarKecil(alat.foto, a.data.foto) ? <img src={gambarKecil(alat.foto, a.data.foto)} alt="" loading="lazy" /> : <Ikon nama="artikel" />}</div>
              <div className="baris-data__isi">
                <a href={`/admin/artikel/tulis/${a.id}/`}>{a.data.judul}</a>
                <p>{[kategori.find((k) => k.id === a.data.kategori)?.nama ?? 'Kategori belum dipilih', waktu(a.data.tanggal, false)].join(' · ')}</p>
                <p>
                  <span className={`status status--${a.status}`}>{a.status === 'terbit' ? 'Terbit' : 'Draf'}</span>
                  {a === unggulan && <span className="redup">Tampil paling besar di halaman Artikel</span>}
                </p>
              </div>
              <div className="baris-data__aksi">
                <a className="tb tb--biasa" href={`/admin/artikel/tulis/${a.id}/`}><Ikon nama="ubah" /> Ubah<span className="sr"> {a.data.judul}</span></a>
                {a.status === 'terbit' && <a className="tb tb--sunyi" href={`/artikel/${a.data.slug}/`} target="_blank" rel="noopener"><Ikon nama="buka" /> Lihat<span className="sr"> {a.data.judul} di website</span></a>}
                <HapusArtikel id={a.id} judul={a.data.judul} terbit={a.status === 'terbit'} hanyaIkon />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel hampa">
          {artikel.length ? (cari ? `Tidak ada artikel berjudul “${cari}”.` : saring === 'draf' ? 'Tidak ada draf. Artikel yang disimpan sebagai draf akan muncul di sini.' : 'Belum ada artikel yang terbit.') : 'Belum ada artikel. Tekan “Tambah Artikel” untuk menulis yang pertama.'}
        </p>
      )}
      <BaruDihapus jenis="artikel" daftar={awal.flatMap((a) => (a.dihapus ? [{ id: a.id, nama: a.data.judul, dihapus: a.dihapus }] : []))} />
      <DaftarBagian menu="artikel" bagian={bagian} terakhir={terakhir} judul="Tulisan lain dan kategori" />
    </>
  );
}
export function HapusArtikel({ id, judul, terbit, hanyaIkon }: { id: string; judul: string; terbit: boolean; hanyaIkon?: boolean }) {
  const alat = useAlat();
  return (
    <Tombol
      rupa="sunyi"
      ikon="sampah"
      hanyaIkon={hanyaIkon ? `Hapus ${judul}` : undefined}
      onClick={async () => {
        const j = await alat.tanya({ judul: 'Hapus artikel ini?', isi: `“${judul}” ${terbit ? 'akan hilang dari website dan ' : ''}dipindahkan ke “Baru dihapus”. Selama 30 hari masih bisa dikembalikan.`, ya: 'Hapus artikel', bahaya: true });
        if (j !== 'ya') return;
        try {
          const r = await api('DELETE', `artikel/${id}`);
          alat.jaga.current = null;
          pindah('/admin/artikel/', r.pesan);
        } catch (e) {
          alat.kabari((e as Error).message, 'buruk');
        }
      }}
    >
      {!hanyaIkon && 'Hapus artikel'}
    </Tombol>
  );
}

function DetailFoto({ f, tutup }: { f: FotoAdmin; tutup(): void }) {
  const alat = useAlat();
  const [d, setD] = useState({ nama: f.nama, alt: f.alt, kreditTeks: f.kreditTeks ?? '', kreditUrl: f.kreditUrl ?? '' });
  const [galat, setGalat] = useState<Galat>({});
  const [sibuk, setSibuk] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const jalan = async (nama: string, f2: () => Promise<{ pesan: string }>, sesudah = tutup) => {
    setSibuk(nama);
    try {
      const r = await f2();
      await alat.segarkanFoto();
      alat.kabari(r.pesan);
      sesudah();
    } catch (e) {
      setGalat((e as GalatApi).galat ?? {});
      alat.kabari((e as Error).message, 'buruk');
      setSibuk('');
    }
  };
  const isian = (k: keyof typeof d, label: string, bantuan?: string): ReactNode => (
    <Isian id={`foto-${k}`} label={label} bantuan={bantuan} galat={galat[k]}>
      <input id={`foto-${k}`} value={d[k]} onChange={(e) => setD({ ...d, [k]: e.target.value })} />
    </Isian>
  );
  return (
    <Dialog
      judul={f.nama}
      lebar="lebar"
      tutup={tutup}
      aksi={
        <>
          <Tombol rupa="utama" sibuk={sibuk === 'simpan'} disabled={Boolean(sibuk)} onClick={() => jalan('simpan', () => api('PUT', `foto/${f.id}`, d))}>Simpan Keterangan</Tombol>
          <Tombol ikon="foto" sibuk={sibuk === 'ganti'} disabled={Boolean(sibuk)} onClick={() => input.current!.click()}>{sibuk === 'ganti' ? 'Mengunggah…' : 'Ganti foto ini'}</Tombol>
          {!f.dipakai.length && (
            <Tombol
              rupa="sunyi"
              ikon="sampah"
              disabled={Boolean(sibuk)}
              onClick={async () => (await alat.tanya({ judul: 'Hapus foto ini?', isi: `“${f.nama}” dihapus permanen dan tidak bisa dikembalikan.`, ya: 'Hapus foto', bahaya: true })) === 'ya' && jalan('hapus', () => api('DELETE', `foto/${f.id}`))}
            >
              Hapus foto
            </Tombol>
          )}
        </>
      }
    >
      <input
        ref={input}
        type="file"
        accept={JENIS_FOTO}
        hidden
        onChange={async (e) => {
          const b = e.target.files?.[0];
          e.target.value = '';
          if (!b) return;
          if (f.dipakai.length && (await alat.tanya({ judul: 'Ganti foto di semua tempat?', isi: `Foto baru langsung tampil di: ${f.dipakai.join(', ')}.`, ya: 'Ganti foto' })) !== 'ya') return;
          jalan('ganti', () => unggah(b, f.id));
        }}
      />
      <div className="detail-foto">
        <div>
          <img src={f.ukuran[f.ukuran.length - 1][1]} width={f.w} height={f.h} alt={f.alt || f.nama} />
          <p className="redup">{f.w} × {f.h} piksel{f.besar ? ` · ${ukuranBerkas(f.besar)}` : ''}</p>
          <h3>Digunakan pada</h3>
          {f.dipakai.length ? <ul>{f.dipakai.map((x) => <li key={x}>{x}</li>)}</ul> : <p>Foto ini belum dipakai, jadi aman dihapus.</p>}
          {f.dipakai.length > 0 && <p className="redup">Foto yang masih dipakai tidak bisa dihapus.</p>}
        </div>
        <div className="tumpuk">
          {isian('nama', 'Nama foto', 'Supaya mudah dicari di sini. Tidak tampil di website.')}
          {isian('alt', 'Isi foto (boleh dikosongkan)', 'Tulis apa yang terlihat, misalnya “Truk box putih di depan gudang”. Dibacakan untuk pengunjung tunanetra dan membantu Google.')}
          <details open={Boolean(f.kreditTeks)} className="lanjutan">
            <summary>Foto milik orang lain?</summary>
            {isian('kreditTeks', 'Pemilik foto (boleh dikosongkan)', 'Kalau diisi, namanya ditulis di bawah foto.')}
            {isian('kreditUrl', 'Link sumber foto (boleh dikosongkan)')}
          </details>
        </div>
      </div>
    </Dialog>
  );
}
export function MediaFoto() {
  const { foto } = useAlat();
  const [cari, setCari] = useState('');
  const [saring, setSaring] = useState('');
  const [buka, setBuka] = useState<string | null>(null);
  const cocok = saringFoto(foto, cari).filter((f) => !saring || !f.dipakai.length);
  const f = foto.find((x) => x.id === buka);
  return (
    <>
      <KepalaHalaman judul="Media Foto" keterangan="Semua foto yang ada di website. Tekan sebuah foto untuk melihat dipakai di mana, menggantinya, atau menghapusnya." />
      <KotakUnggah banyak selesai={() => (setSaring(''), setCari(''))} label="Unggah foto baru" />
      <div className="saring">
        <div className="saring__pilihan" role="group" aria-label="Tampilkan">
          <button type="button" aria-pressed={!saring} onClick={() => setSaring('')}>Semua <span>{foto.length}</span></button>
          <button type="button" aria-pressed={Boolean(saring)} onClick={() => setSaring('sisa')}>Belum dipakai <span>{foto.filter((x) => !x.dipakai.length).length}</span></button>
        </div>
        <KotakCari nilai={cari} ubah={setCari} label="Cari nama foto" />
      </div>
      <KisiFoto daftar={cocok} pilih={(x) => setBuka(x.id)} kosong={cari ? `Tidak ada foto bernama “${cari}”.` : 'Semua foto sedang dipakai di website.'} />
      {f && <DetailFoto key={f.id} f={f} tutup={() => setBuka(null)} />}
    </>
  );
}

type OrangAdmin = Awaited<ReturnType<typeof semuaPengguna>>[number];
function FormPengguna({ p, saya, tutup }: { p: OrangAdmin | null; saya: boolean; tutup(): void }) {
  const alat = useAlat();
  const [d, setD] = useState({ nama: p?.nama ?? '', surel: p?.surel ?? '', peran: p?.peran ?? 'staf', aktif: p?.aktif ?? true, sandi: '' });
  const [galat, setGalat] = useState<Galat>({});
  const [sibuk, setSibuk] = useState(false);
  return (
    <Dialog
      judul={p ? `Ubah ${p.nama}` : 'Tambah pengguna'}
      tutup={tutup}
      aksi={
        <>
          <Tombol
            rupa="utama"
            sibuk={sibuk}
            onClick={async () => {
              setSibuk(true);
              try {
                const { sandi, ...lain } = d;
                const kunci = sandi || !p ? await kunciBaru(sandi) : {};
                pindah('/admin/pengguna/', (await api(p ? 'PUT' : 'POST', p ? `pengguna/${p.id}` : 'pengguna', { ...lain, ...kunci })).pesan);
              } catch (e) {
                setGalat((e as GalatApi).galat ?? {});
                alat.kabari((e as Error).message, 'buruk');
                setSibuk(false);
              }
            }}
          >
            {p ? 'Simpan Perubahan' : 'Tambah pengguna'}
          </Tombol>
          <Tombol onClick={tutup}>Batal</Tombol>
        </>
      }
    >
      <div className="tumpuk">
        <Isian id="p-nama" label="Nama" galat={galat.nama}><input id="p-nama" value={d.nama} onChange={(e) => setD({ ...d, nama: e.target.value })} autoComplete="off" /></Isian>
        <Isian id="p-surel" label="Email" bantuan="Dipakai untuk masuk." galat={galat.surel}><input id="p-surel" type="email" value={d.surel} onChange={(e) => setD({ ...d, surel: e.target.value })} autoComplete="off" /></Isian>
        <IsianSandi id="p-sandi" baru label={p ? 'Kata sandi baru (boleh dikosongkan)' : 'Kata sandi'} bantuan={p ? 'Isi hanya kalau ingin menggantinya, misalnya karena lupa.' : 'Paling sedikit 10 huruf atau angka. Berikan langsung ke orangnya, dan minta menggantinya setelah masuk.'} galat={galat.sandi} nilai={d.sandi} ubah={(v) => setD({ ...d, sandi: v })} />
        {!saya && (
          <fieldset className="pilih-peran">
            <legend>Yang boleh dilakukan</legend>
            {[['staf', 'Staf', 'Mengubah semua isi website.'], ['pemilik', 'Pemilik', 'Mengubah semua isi website dan mengatur pengguna.']].map(([v, l, k]) => (
              <label key={v}><input type="radio" name="peran" checked={d.peran === v} onChange={() => setD({ ...d, peran: v })} /><span><strong>{l}</strong>{k}</span></label>
            ))}
          </fieldset>
        )}
        {p && !saya && (
          <div className="isian isian--centang">
            <input id="p-aktif" type="checkbox" checked={d.aktif} onChange={(e) => setD({ ...d, aktif: e.target.checked })} />
            <div><label htmlFor="p-aktif">Boleh masuk</label><p className="isian__bantuan">Hilangkan centang kalau orang ini sudah tidak bekerja di sini.</p></div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
export function DaftarPengguna({ daftar, saya }: { daftar: OrangAdmin[]; saya: string }) {
  const [buka, setBuka] = useState<OrangAdmin | null | undefined>();
  return (
    <>
      <KepalaHalaman judul="Pengguna" keterangan="Orang yang boleh masuk dan mengubah isi website. Beri setiap orang akunnya sendiri supaya aktivitasnya tercatat.">
        <Tombol rupa="utama" ikon="plus" onClick={() => setBuka(null)}>Tambah pengguna</Tombol>
      </KepalaHalaman>
      <ul className="panel baris-data">
        {daftar.map((p) => (
          <li key={p.id}>
            <div className="baris-data__isi">
              <strong>{p.nama}{p.surel === saya && ' (Anda)'}</strong>
              <p>{p.surel}</p>
              <p>
                <span className={`status status--${p.aktif ? 'terbit' : 'sembunyi'}`}>{p.aktif ? (p.peran === 'pemilik' ? 'Pemilik' : 'Staf') : 'Tidak bisa masuk'}</span>
                <span className="redup">{p.terakhirMasuk ? `Terakhir masuk ${waktu(p.terakhirMasuk)}` : 'Belum pernah masuk'}</span>
              </p>
            </div>
            <div className="baris-data__aksi"><Tombol ikon="ubah" onClick={() => setBuka(p)}>Ubah<span className="sr"> {p.nama}</span></Tombol></div>
          </li>
        ))}
      </ul>
      {buka !== undefined && <FormPengguna p={buka} saya={buka?.surel === saya} tutup={() => setBuka(undefined)} />}
    </>
  );
}

export function GantiSandi({ surel }: { surel: string }) {
  const alat = useAlat();
  const [d, setD] = useState({ lama: '', baru: '' });
  const [galat, setGalat] = useState<Galat>({});
  const [sibuk, setSibuk] = useState(false);
  return (
    <>
      <KepalaHalaman judul="Ganti kata sandi" keterangan="Setelah diganti, akun Anda otomatis keluar dari komputer dan HP lain." />
      <form
        className="panel panel--isian panel--sempit"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          setSibuk(true);
          setGalat({});
          try {
            const baru = await kunciBaru(d.baru, 'baru');
            alat.kabari((await api('POST', 'sandi', { lama: await kunciLama(surel, d.lama), ...baru })).pesan);
            setD({ lama: '', baru: '' });
          } catch (g) {
            setGalat((g as GalatApi).galat ?? {});
            alat.kabari((g as Error).message, 'buruk');
          }
          setSibuk(false);
        }}
      >
        <IsianSandi id="lama" label="Kata sandi sekarang" galat={galat.lama} nilai={d.lama} ubah={(v) => setD({ ...d, lama: v })} />
        <IsianSandi id="baru" baru label="Kata sandi baru" bantuan="Paling sedikit 10 huruf atau angka. Gabungan beberapa kata paling mudah diingat." galat={galat.baru} nilai={d.baru} ubah={(v) => setD({ ...d, baru: v })} />
        <div><Tombol type="submit" rupa="utama" sibuk={sibuk}>Ganti kata sandi</Tombol></div>
      </form>
    </>
  );
}
