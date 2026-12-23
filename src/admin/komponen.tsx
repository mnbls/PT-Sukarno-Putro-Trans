// Komponen dasar dashboard: ikon, tombol, dialog.
import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

const jalur: Record<string, ReactNode> = {
  dasbor: <><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></>,
  beranda: <path d="m3 11 9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5" />,
  armada: <><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.6a1 1 0 0 0-.2-.6l-3.5-4.4a1 1 0 0 0-.8-.4H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></>,
  layanan: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4a3 3 0 0 1 6 0M9 12l2 2 4-4" /></>,
  profil: <path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 10h4a1 1 0 0 1 1 1v10M2 21h20M8 8h3M8 12h3M8 16h3" />,
  artikel: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" />,
  kontak: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" />,
  foto: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5L6 20" /></>,
  pengaturan: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
  pengguna: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 15c1.700.9 2.700 2.600 3 5" /></>,
  bantuan: <><circle cx="12" cy="12" r="9" /><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .8-1 1.700M12 17v.01" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  tutup: <path d="M6 6l12 12M18 6 6 18" />,
  panah: <path d="M5 12h14M13 6l6 6-6 6" />,
  kembali: <path d="M19 12H5M11 6l-6 6 6 6" />,
  keluar: <path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M10 8l-4 4 4 4M6 12h10" />,
  buka: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  cek: <path d="m5 12 5 5L20 7" />,
  peringatan: <path d="M12 4 2.500 20h19zM12 10v4M12 17v.01" />,
  mata: <><path d="M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  sampah: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />,
  ubah: <path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3" />,
  naik: <path d="M12 19V5M6 11l6-6 6 6" />,
  turun: <path d="M12 5v14M6 13l6 6 6-6" />,
  bawah: <path d="m6 9 6 6 6-6" />,
  jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  cari: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  unggah: <path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />,
  bintang: <path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z" />,
  komputer: <><rect x="3" y="4" width="18" height="12" rx="1" /><path d="M8 20h8M12 16v4" /></>,
  hp: <><rect x="7" y="2.500" width="10" height="19" rx="2" /><path d="M11 18.500h2" /></>,
  tebal: <path d="M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z" strokeWidth="2.500" />,
  miring: <path d="M10 5h8M6 19h8M14 5l-4 14" />,
  poin: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.500 6v.01M4.500 12v.01M4.500 18v.01" strokeWidth="3" /></>,
  nomor: <path d="M10 6h10M10 12h10M10 18h10M4 5l1.500-1v5M4 14.500c0-1.500 2.500-1.500 2.500 0 0 1-2.500 2-2.500 3.500h2.500" />,
  kutipan: <path d="M9 7c-3 1-4.500 3-4.500 6.500V17H9v-4.500H6.500M19 7c-3 1-4.500 3-4.500 6.500V17H19v-4.500h-2.500" />,
  tautan: <path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17" />,
  urung: <path d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" />,
  ulang: <path d="m16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3" />,
};
export function Ikon({ nama }: { nama: string }) {
  return (
    <svg className="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {jalur[nama]}
    </svg>
  );
}

interface PropTombol extends ButtonHTMLAttributes<HTMLButtonElement> {
  rupa?: 'utama' | 'biasa' | 'bahaya' | 'sunyi';
  ikon?: string;
  sibuk?: boolean;
  /** hanya ikon; label dibaca pembaca layar dan tampil saat kursor di atasnya */
  hanyaIkon?: string;
}
export function Tombol({ rupa = 'biasa', ikon, sibuk, hanyaIkon, children, className = '', ...sisa }: PropTombol) {
  return (
    <button type="button" {...sisa} disabled={sisa.disabled || sibuk} aria-busy={sibuk || undefined} aria-label={hanyaIkon} title={hanyaIkon} className={`tb tb--${rupa} ${hanyaIkon ? 'tb--ikon' : ''} ${className}`}>
      {ikon && <Ikon nama={ikon} />}
      {children}
    </button>
  );
}

/** Dialog bawaan browser: fokus terkurung dan tombol Esc bekerja tanpa kode tambahan */
export function Dialog({ judul, tutup, lebar = 'sedang', kelas = '', aksi, children }: { judul: string; tutup(): void; lebar?: 'sempit' | 'sedang' | 'lebar' | 'penuh'; kelas?: string; aksi?: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const asal = document.activeElement as HTMLElement | null;
    d.showModal();
    return () => {
      d.close();
      asal?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`dlg dlg--${lebar} ${kelas}`}
      aria-label={judul}
      onCancel={(e) => {
        if (e.target !== ref.current) return; // pemilih berkas di dalam dialog juga mengirim "cancel"
        e.preventDefault();
        tutup();
      }}
      onMouseDown={(e) => e.target === ref.current && tutup()}
    >
      <div className="dlg__isi">
        <header className="dlg__kepala">
          <h2>{judul}</h2>
          <Tombol rupa="sunyi" ikon="tutup" hanyaIkon="Tutup" onClick={tutup} />
        </header>
        <div className="dlg__badan">{children}</div>
        {aksi && <footer className="dlg__aksi">{aksi}</footer>}
      </div>
    </dialog>
  );
}
export const Keterangan = ({ children, jenis = 'info' }: { children: ReactNode; jenis?: 'info' | 'awas' }) => (
  <div className={`ket ket--${jenis}`}>
    <Ikon nama={jenis === 'awas' ? 'peringatan' : 'cek'} />
    <div>{children}</div>
  </div>
);
