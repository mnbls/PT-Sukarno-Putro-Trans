// Formulir dari skema: label, petunjuk, contoh, dan pesan kesalahan selalu di tempat yang sama.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Bidang } from '../cms/skema';
import { periksa, type Data, type Galat } from '../cms/periksa';
import { useAlat } from './alat';
import { Ikon, Tombol } from './komponen';
import { IsianFoto } from './PilihFoto';

export const idIsian = (jalur: string) => `f-${jalur.replace(/\./g, '-')}`;

export function IsianBidang({ b, nilai, ubah, galat, jalur }: { b: Bidang; nilai: unknown; ubah(v: unknown): void; galat: Galat; jalur: string }) {
  const id = idIsian(jalur);
  const salah = galat[jalur];
  const teks = String(nilai ?? '');
  const ket = [b.bantuan && `${id}-b`, b.contoh && `${id}-c`, salah && `${id}-g`].filter(Boolean).join(' ') || undefined;

  if (b.jenis === 'daftar') return <DaftarBidang b={b} nilai={(nilai as Data[]) ?? []} ubah={ubah} galat={galat} jalur={jalur} />;
  if (b.jenis === 'centang')
    return (
      <div className="isian isian--centang">
        <input id={id} type="checkbox" checked={nilai === true} onChange={(e) => ubah(e.target.checked)} aria-describedby={ket} />
        <div>
          <label htmlFor={id}>{b.label}</label>
          {b.bantuan && <p className="isian__bantuan" id={`${id}-b`}>{b.bantuan}</p>}
        </div>
      </div>
    );

  const umum = { id, value: teks, 'aria-invalid': Boolean(salah) || undefined, 'aria-describedby': ket, onChange: (e: { target: { value: string } }) => ubah(e.target.value) };
  const jenisInput = { telepon: 'tel', surel: 'email', tautan: 'url', tanggal: 'date' }[b.jenis as string] ?? 'text';
  const sisa = b.maks && b.jenis !== 'foto' ? b.maks - teks.length : Infinity;
  return (
    <div className={`isian ${salah ? 'isian--salah' : ''}`}>
      <label htmlFor={id}>
        {b.label} {!b.wajib && <span className="isian__boleh">(boleh dikosongkan)</span>}
      </label>
      {b.bantuan && <p className="isian__bantuan" id={`${id}-b`}>{b.bantuan}</p>}
      {b.contoh && <p className="isian__bantuan" id={`${id}-c`}>Contoh: {b.contoh}</p>}
      {salah && <p className="isian__galat" id={`${id}-g`}><Ikon nama="peringatan" />{salah}</p>}
      {b.jenis === 'foto' ? (
        <IsianFoto id={id} nilai={teks} ubah={ubah} wajib={b.wajib} galat={salah} label={b.label} />
      ) : b.jenis === 'paragraf' ? (
        <textarea {...umum} rows={b.baris ?? 4} />
      ) : b.jenis === 'pilihan' ? (
        <select {...umum}>
          <option value="">Pilih {b.label.toLowerCase()}</option>
          {b.pilihan!.map((p) => <option key={p.nilai} value={p.nilai}>{p.label}</option>)}
        </select>
      ) : (
        <input {...umum} type={jenisInput} className={b.maks && b.maks <= 20 ? 'pendek' : undefined} autoComplete="off" />
      )}
      {sisa < b.maks! * 0.25 && <p className={`isian__sisa ${sisa < 0 ? 'isian__sisa--lebih' : ''}`} aria-live="polite">{sisa >= 0 ? `Sisa ${sisa} huruf` : `Kelebihan ${-sisa} huruf`}</p>}
    </div>
  );
}

const kosongkan = (bidang: Bidang[]): Data => Object.fromEntries(bidang.map((b) => [b.nama, b.jenis === 'daftar' ? [] : b.jenis === 'centang' ? false : '']));

function DaftarBidang({ b, nilai, ubah, galat, jalur }: { b: Bidang; nilai: Data[]; ubah(v: Data[]): void; galat: Galat; jalur: string }) {
  const { kabari } = useAlat();
  const id = idIsian(jalur);
  const sebutan = b.sebutan ?? 'baris';
  const Besar = sebutan.charAt(0).toUpperCase() + sebutan.slice(1);
  // Baris yang isinya panjang dilipat, supaya daftar bisa dibaca sekilas
  const dilipat = b.isi!.some((x) => x.jenis === 'paragraf');
  const [terbuka, setTerbuka] = useState<Set<number>>(new Set());
  const [fokus, setFokus] = useState<number | null>(null);
  const daftar = useRef<HTMLOListElement>(null);
  const terkini = useRef(nilai);
  terkini.current = nilai;

  useEffect(() => {
    if (fokus === null) return;
    daftar.current?.children[fokus]?.querySelector<HTMLElement>('input, textarea, select, .foto-isian button')?.focus();
    setFokus(null);
  }, [fokus]);
  const barisSalah = Object.keys(galat).flatMap((k) => (k.startsWith(`${jalur}.`) ? [Number(k.slice(jalur.length + 1).split('.')[0])] : []));

  const pindah = (dari: number, ke: number) => {
    const baru = [...nilai];
    baru.splice(ke, 0, ...baru.splice(dari, 1));
    setTerbuka(new Set([...terbuka].map((n) => (n === dari ? ke : n === ke ? dari : n))));
    ubah(baru);
  };
  const hapus = (i: number) => {
    const isi = nilai[i];
    ubah(nilai.filter((_, n) => n !== i));
    setTerbuka(new Set([...terbuka].filter((n) => n !== i).map((n) => (n > i ? n - 1 : n))));
    if (Object.values(isi).some((v) => String(v ?? '').trim()))
      kabari(`${Besar} dihapus dari daftar.`, 'baik', { label: 'Urungkan', jalankan: () => ubah([...terkini.current.slice(0, i), isi, ...terkini.current.slice(i)]) });
  };

  return (
    <fieldset className="daftar-isian" id={id} tabIndex={-1}>
      <legend>
        {b.label} {!b.min && <span className="isian__boleh">(boleh dikosongkan)</span>}
      </legend>
      {b.bantuan && <p className="isian__bantuan">{b.bantuan}</p>}
      {galat[jalur] && <p className="isian__galat"><Ikon nama="peringatan" />{galat[jalur]}</p>}
      <ol ref={daftar}>
        {nilai.map((r, i) => {
          const buka = !dilipat || terbuka.has(i) || barisSalah.includes(i);
          const ringkas = String(r[b.isi![0].nama] ?? '').trim();
          return (
            <li key={i} className={buka ? 'buka' : ''}>
              <div className="daftar-isian__kepala">
                {dilipat ? (
                  <button type="button" className="daftar-isian__buka" aria-expanded={buka} onClick={() => setTerbuka((t) => { const s = new Set(t); if (!s.delete(i)) s.add(i); return s; })}>
                    <Ikon nama="bawah" />
                    <span>{ringkas || `${Besar} baru`}</span>
                  </button>
                ) : (
                  <p>{Besar} {i + 1}</p>
                )}
                {!b.tetap && (
                  <div className="daftar-isian__alat">
                    <Tombol rupa="sunyi" ikon="naik" hanyaIkon={`Naikkan ${sebutan} ${i + 1}`} disabled={i === 0} onClick={() => pindah(i, i - 1)} />
                    <Tombol rupa="sunyi" ikon="turun" hanyaIkon={`Turunkan ${sebutan} ${i + 1}`} disabled={i === nilai.length - 1} onClick={() => pindah(i, i + 1)} />
                    <Tombol rupa="sunyi" ikon="sampah" hanyaIkon={`Hapus ${sebutan} ${i + 1}`} disabled={nilai.length <= (b.min ?? 0)} onClick={() => hapus(i)} />
                  </div>
                )}
              </div>
              {buka && (
                <div className="daftar-isian__isi">
                  {b.isi!.map((x) => (
                    <IsianBidang key={x.nama} b={x} nilai={r[x.nama]} galat={galat} jalur={`${jalur}.${i}.${x.nama}`} ubah={(v) => ubah(nilai.map((lama, n) => (n === i ? { ...lama, [x.nama]: v } : lama)))} />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!b.tetap && (
        <div className="daftar-isian__tambah">
          <Tombol
            ikon="plus"
            disabled={Boolean(b.maks && nilai.length >= b.maks)}
            onClick={() => {
              ubah([...nilai, kosongkan(b.isi!)]);
              setTerbuka(new Set([...terbuka, nilai.length]));
              setFokus(nilai.length);
            }}
          >
            Tambah {sebutan}
          </Tombol>
          {b.maks && nilai.length >= b.maks && <p>Sudah {b.maks} {sebutan}, jumlah paling banyak.</p>}
          {Boolean(b.min) && nilai.length <= b.min! && <p>Paling sedikit {b.min} {sebutan}.</p>}
        </div>
      )}
    </fieldset>
  );
}

/** Rangkuman kesalahan di atas formulir; tiap barisnya membawa ke isian yang salah */
export function RangkumanGalat({ galat }: { galat: Galat }) {
  const daftar = Object.entries(galat);
  if (!daftar.length) return null;
  return (
    <div className="rangkuman" role="alert">
      <h2>{daftar.length === 1 ? 'Ada 1 isian yang perlu diperbaiki' : `Ada ${daftar.length} isian yang perlu diperbaiki`}</h2>
      <ul>
        {daftar.map(([k, pesan]) => (
          <li key={k}>
            <a href={`#${idIsian(k)}`} onClick={(e) => (e.preventDefault(), document.getElementById(idIsian(k))?.focus())}>{pesan}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Data formulir + pengaman: cadangan di browser, penjaga halaman, dan pemeriksaan isian */
export function useFormulir({ awal, bidang, kunci, simpan }: { awal: Data; bidang: Bidang[]; kunci: string; simpan(data: Data): Promise<Data | null> }) {
  const alat = useAlat();
  const [data, setData] = useState(awal);
  const [tersimpan, setTersimpan] = useState(awal);
  const [galat, setGalat] = useState<Galat>({});
  const [sibuk, setSibuk] = useState(false);
  const [cadangan, setCadangan] = useState<{ data: Data; waktu: string } | null>(null);
  const berubah = useMemo(() => JSON.stringify(data) !== JSON.stringify(tersimpan), [data, tersimpan]);
  const laci = `cms:cadangan:${kunci}`;

  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem(laci) ?? 'null');
      if (c && JSON.stringify(c.data) !== JSON.stringify(awal)) setCadangan(c);
      else localStorage.removeItem(laci);
    } catch {
      /* penyimpanan browser dimatikan; fitur lain tetap jalan */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!berubah) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(laci, JSON.stringify({ data, waktu: new Date().toISOString() }));
      } catch {
        /* penuh atau dimatikan */
      }
    }, 600);
    return () => clearTimeout(t);
  }, [data, berubah, laci]);
  const buang = () => localStorage.removeItem(laci);

  const jalankan = async (kirim = simpan, bidangPeriksa = bidang): Promise<boolean> => {
    const { galat: g } = periksa(bidangPeriksa, data);
    setGalat(g);
    if (Object.keys(g).length) {
      sorotGalat(Object.keys(g)[0]);
      return false;
    }
    setSibuk(true);
    try {
      const hasil = await kirim(data);
      if (hasil) {
        setData(hasil);
        setTersimpan(hasil);
        setCadangan(null);
        buang();
      }
      return Boolean(hasil);
    } catch (e) {
      const ge = (e as { galat?: Galat }).galat;
      if (ge) {
        setGalat(ge);
        sorotGalat(Object.keys(ge)[0]);
      }
      alat.kabari((e as Error).message, 'buruk');
      return false;
    } finally {
      setSibuk(false);
    }
  };
  const terkini = useRef(jalankan);
  terkini.current = jalankan;
  useEffect(() => {
    alat.jaga.current = berubah ? { simpan: () => terkini.current(), buang } : null;
    return () => {
      alat.jaga.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [berubah]);

  const ubah = (nama: string, v: unknown) => {
    setData((d) => ({ ...d, [nama]: v }));
    // Pesan kesalahan hilang begitu isiannya mulai diperbaiki
    setGalat((g) => Object.fromEntries(Object.entries(g).filter(([k]) => k !== nama && !k.startsWith(`${nama}.`))));
  };
  return { data, setData, ubah, galat, sibuk, berubah, jalankan, cadangan, buangCadangan: () => (buang(), setCadangan(null)), pakaiCadangan: () => (setData(cadangan!.data), setCadangan(null)) };
}
const sorotGalat = (k: string) => setTimeout(() => {
  const el = document.getElementById(idIsian(k));
  el?.focus({ preventScroll: true });
  (el?.closest('.isian, .daftar-isian') ?? el)?.scrollIntoView({ block: 'center' });
}, 30);
