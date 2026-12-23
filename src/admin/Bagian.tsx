// Halaman menu (daftar bagian) dan halaman ubah satu bagian atau satu truk.
import { useState, type ReactNode } from 'react';
import type { Bagian, Bidang, Menu } from '../cms/skema';
import type { Data } from '../cms/periksa';
import { api, pindah, useAlat, waktu } from './alat';
import { Dialog, Ikon, Keterangan, Tombol } from './komponen';
import { IsianBidang, RangkumanGalat, useFormulir } from './Formulir';
import { DialogPratinjau, PanelPratinjau, type IsiPratinjau } from './Pratinjau';

const ekor = (kunci: string) => kunci.split('.')[1];
export const alamatBagian = (menu: string, kunci: string) => `/admin/${menu}/${ekor(kunci)}/`;

export function KepalaHalaman({ judul, keterangan, kembali, children }: { judul: string; keterangan?: ReactNode; kembali?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <header className="kepala">
      {kembali && <a className="kepala__kembali" href={kembali.href}><Ikon nama="kembali" /> {kembali.label}</a>}
      <div className="kepala__baris">
        <div>
          <h1>{judul}</h1>
          {keterangan && <p>{keterangan}</p>}
        </div>
        {children && <div className="baris-tombol">{children}</div>}
      </div>
    </header>
  );
}

export function DaftarBagian({ menu, bagian, terakhir, judul }: { menu: string; bagian: Bagian[]; terakhir: Record<string, string>; judul?: string }) {
  return (
    <section className="bagian-daftar">
      {judul && <h2>{judul}</h2>}
      <ul className="panel daftar-tautan">
        {bagian.map((b) => (
          <li key={b.kunci}>
            <a href={alamatBagian(menu, b.kunci)}>
              <span>
                <strong>{b.judul}</strong>
                <span>{b.keterangan}</span>
                {terakhir[b.kunci] && <small>Terakhir diubah {waktu(terakhir[b.kunci])}</small>}
              </span>
              <span className="daftar-tautan__aksi">Ubah <Ikon nama="panah" /></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
export function HalamanMenu({ menu, terakhir }: { menu: Menu; terakhir: Record<string, string> }) {
  return (
    <>
      <KepalaHalaman judul={menu.nama} keterangan={menu.keterangan} />
      <DaftarBagian menu={menu.id} bagian={menu.bagian} terakhir={terakhir} />
    </>
  );
}

function DialogRiwayat({ jenis, objek, pakai, tutup }: { jenis: string; objek: string; pakai(d: Data): void; tutup(): void }) {
  const [daftar, setDaftar] = useState<{ id: number; waktu: string; oleh: string; sebelum: Data }[] | null>(null);
  const [galat, setGalat] = useState('');
  useState(() => {
    api<{ daftar: typeof daftar }>('GET', `riwayat/${jenis}/${encodeURIComponent(objek)}`).then((r) => setDaftar(r.daftar), (e) => setGalat(e.message));
  });
  return (
    <Dialog judul="Kembalikan versi sebelumnya" tutup={tutup}>
      {galat ? <p>{galat}</p> : !daftar ? <p className="redup">Memuat…</p> : !daftar.length ? <p>Belum ada versi sebelumnya. Versi lama tersimpan otomatis setiap kali Anda menyimpan perubahan.</p> : (
        <>
          <p>Pilih isi yang ingin dipakai lagi. Isinya masuk ke formulir dulu, dan baru tampil di website setelah Anda menyimpannya.</p>
          <ul className="riwayat">
            {daftar.map((r) => (
              <li key={r.id}>
                <span>Isi sebelum diubah {r.oleh} pada {waktu(r.waktu)}</span>
                <Tombol onClick={() => (pakai(r.sebelum), tutup())}>Pakai versi ini</Tombol>
              </li>
            ))}
          </ul>
        </>
      )}
    </Dialog>
  );
}
export { DialogRiwayat };

export function BarCadangan({ waktu: w, pakai, buang }: { waktu: string; pakai(): void; buang(): void }) {
  return (
    <div className="cadangan">
      <p>Ada perubahan dari {waktu(w)} yang belum sempat disimpan.</p>
      <div className="baris-tombol">
        <Tombol onClick={pakai}>Lanjutkan perubahan itu</Tombol>
        <Tombol rupa="sunyi" onClick={buang}>Buang</Tombol>
      </div>
    </div>
  );
}

interface PropUbah {
  judul: string;
  keterangan: string;
  kembali: { href: string; label: string };
  jugaDi?: string;
  bidang: Bidang[];
  awal: Data;
  kunci: string;
  simpan(d: Data): Promise<Data | null>;
  pratinjau(d: Data): IsiPratinjau;
  riwayat?: { jenis: string; objek: string };
  labelSimpan?: string;
  aksi?: ReactNode;
  /** Isian lain yang ikut berubah saat satu isian diubah */
  ikut?(nama: string, nilai: unknown): Data;
}
export function HalamanUbah(p: PropUbah) {
  const { kabari } = useAlat();
  const f = useFormulir({ awal: p.awal, bidang: p.bidang, kunci: p.kunci, simpan: p.simpan });
  const [besar, setBesar] = useState(false);
  const [riwayat, setRiwayat] = useState(false);
  const isi = p.pratinjau(f.data);
  const labelSimpan = p.labelSimpan ?? 'Simpan Perubahan';
  return (
    <>
      <KepalaHalaman judul={p.judul} keterangan={p.keterangan} kembali={p.kembali}>{p.aksi}</KepalaHalaman>
      <div className="ubah">
        <form
          className="ubah__form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            f.jalankan();
          }}
        >
          {f.cadangan && <BarCadangan waktu={f.cadangan.waktu} pakai={f.pakaiCadangan} buang={f.buangCadangan} />}
          <RangkumanGalat galat={f.galat} />
          {p.jugaDi && <Keterangan>Bagian ini juga tampil di {p.jugaDi}. Cukup diubah sekali di sini.</Keterangan>}
          <div className="panel panel--isian">
            {p.bidang.map((b) => (
              <IsianBidang key={b.nama} b={b} nilai={f.data[b.nama]} ubah={(v) => (f.ubah(b.nama, v), Object.entries(p.ikut?.(b.nama, v) ?? {}).forEach(([n, x]) => f.ubah(n, x)))} galat={f.galat} jalur={b.nama} />
            ))}
          </div>
          <div className="bar-simpan">
            <Tombol type="submit" rupa="utama" sibuk={f.sibuk}>{f.sibuk ? 'Menyimpan…' : labelSimpan}</Tombol>
            <Tombol ikon="mata" onClick={() => setBesar(true)}>Lihat Pratinjau</Tombol>
            <p className={f.berubah ? 'bar-simpan__belum' : undefined}>{f.berubah ? 'Ada perubahan yang belum disimpan' : p.riwayat ? 'Semua perubahan sudah tersimpan' : ''}</p>
          </div>
          {p.riwayat && (
            <p className="ubah__riwayat">
              Salah mengubah? <button type="button" className="tautan" onClick={() => setRiwayat(true)}>Kembalikan versi sebelumnya</button>
            </p>
          )}
        </form>
        <PanelPratinjau isi={isi} besar={() => setBesar(true)} />
      </div>
      {besar && <DialogPratinjau isi={isi} tutup={() => setBesar(false)} />}
      {riwayat && (
        <DialogRiwayat
          {...p.riwayat!}
          tutup={() => setRiwayat(false)}
          pakai={(d) => {
            f.setData((kini) => ({ ...kini, ...d }));
            kabari('Versi lama sudah masuk ke formulir. Periksa dulu, lalu tekan Simpan Perubahan.');
          }}
        />
      )}
    </>
  );
}

export function UbahBagian({ menu, bagian, awal, versi: versiAwal, halaman }: { menu: { id: string; nama: string }; bagian: Bagian; awal: Data; versi: string | null; halaman?: { ke: string; sorot?: string } }) {
  const { kabari } = useAlat();
  const [versi, setVersi] = useState(versiAwal);
  return (
    <HalamanUbah
      judul={bagian.judul}
      keterangan={bagian.keterangan}
      kembali={{ href: `/admin/${menu.id}/`, label: menu.nama }}
      jugaDi={bagian.jugaDi}
      bidang={bagian.bidang}
      awal={awal}
      kunci={bagian.kunci}
      riwayat={{ jenis: 'isi', objek: bagian.kunci }}
      pratinjau={(data) => ({ ganti: { jenis: 'isi', kunci: bagian.kunci, data }, ke: halaman?.ke ?? bagian.halaman, sorot: halaman?.sorot ?? bagian.sorot })}
      simpan={async (data) => {
        const r = await api<{ versi: string; data: Data }>('PUT', `isi/${bagian.kunci}`, { data, versi });
        setVersi(r.versi);
        kabari(r.pesan, 'baik', { label: 'Lihat di website', jalankan: () => window.open(halaman?.ke ?? bagian.halaman, '_blank', 'noopener') });
        return r.data;
      }}
    />
  );
}

const bidangTampil: Bidang = { nama: 'tampil', label: 'Tampilkan di website', jenis: 'centang', bantuan: 'Hilangkan centang kalau truk ini sedang tidak disewakan. Datanya tetap tersimpan.' };
export function UbahTruk({ truk, bidang }: { truk: { id: string; versi: string; data: object; tampil: boolean } | null; bidang: Bidang[] }) {
  const alat = useAlat();
  const [versi, setVersi] = useState(truk?.versi);
  const id = truk?.id ?? 'baru';
  const semua = [...bidang, bidangTampil];
  const kosong = Object.fromEntries(semua.map((b) => [b.nama, b.jenis === 'daftar' ? [] : b.jenis === 'centang' ? b.nama === 'tampil' : '']));
  return (
    <HalamanUbah
      judul={truk ? String((truk.data as Data).nama) : 'Tambah Armada'}
      keterangan={truk ? 'Data ini tampil di halaman Armada, halaman Beranda, dan pilihan truk di form penawaran.' : 'Isi data truk baru. Setelah disimpan, truknya tampil di halaman Armada dan Beranda.'}
      kembali={{ href: '/admin/armada/', label: 'Armada' }}
      bidang={semua}
      awal={truk ? { ...kosong, ...truk.data, tampil: truk.tampil } : kosong}
      kunci={`armada.${id}`}
      // Foto unggahan sendiri berarti truk milik perusahaan: label “Contoh unit” dilepas
      // (foto yang baru saja diunggah belum ada di daftar)
      ikut={(nama, nilai) => (nama === 'foto' && nilai && (alat.foto.find((x) => x.id === nilai)?.ukuran[0][1].startsWith('/media/') ?? true) ? { fotoContoh: false } : {})}
      riwayat={truk ? { jenis: 'armada', objek: truk.id } : undefined}
      labelSimpan={truk ? undefined : 'Simpan Armada'}
      pratinjau={({ tampil: _, ...data }) => ({ ganti: { jenis: 'armada', id, data }, ke: '/armada/', sorot: `[data-pilih="${id}"]` })}
      aksi={truk && <HapusTruk id={truk.id} nama={String((truk.data as Data).nama)} selesai={(pesan) => pindah('/admin/armada/', pesan)} />}
      simpan={async ({ tampil, ...data }) => {
        const r = await api<{ id: string; versi: string; data: Data }>(truk ? 'PUT' : 'POST', truk ? `armada/${id}` : 'armada', { data, tampil, versi });
        if (!truk) {
          alat.jaga.current = null;
          localStorage.removeItem('cms:cadangan:armada.baru');
          pindah('/admin/armada/', r.pesan);
          return null;
        }
        setVersi(r.versi);
        alat.kabari(r.pesan, 'baik', { label: 'Lihat di website', jalankan: () => window.open('/armada/', '_blank', 'noopener') });
        return { ...r.data, tampil };
      }}
    />
  );
}
export function HapusTruk({ id, nama, selesai, hanyaIkon }: { id: string; nama: string; selesai(pesan: string): void; hanyaIkon?: boolean }) {
  const alat = useAlat();
  return (
    <Tombol
      rupa={hanyaIkon ? 'sunyi' : 'biasa'}
      ikon="sampah"
      hanyaIkon={hanyaIkon ? `Hapus ${nama}` : undefined}
      onClick={async () => {
        const j = await alat.tanya({ judul: `Hapus ${nama}?`, isi: `${nama} akan hilang dari halaman Armada, Beranda, dan form penawaran. Selama 30 hari masih bisa dikembalikan dari menu Armada.`, ya: `Hapus ${nama}`, bahaya: true });
        if (j !== 'ya') return;
        try {
          const r = await api('DELETE', `armada/${id}`);
          alat.jaga.current = null;
          selesai(r.pesan);
        } catch (e) {
          alat.kabari((e as Error).message, 'buruk');
        }
      }}
    >
      {!hanyaIkon && 'Hapus'}
    </Tombol>
  );
}
