// Kotak tulis artikel. Yang disimpan hanya bentuk tulisan yang dikenal website (lihat server/bersihkan.ts).
import { useEffect, useRef, useState } from 'react';
import { EditorContent, mergeAttributes, Node, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TableKit } from '@tiptap/extension-table';
import type { FotoAdmin } from '../cms/server/admin';
import { useAlat } from './alat';
import { Dialog, Ikon, Tombol } from './komponen';
import { PilihFoto } from './PilihFoto';
import { Isian } from './Masuk';

const Gambar = Node.create<{ alamat(id: string): string }>({
  name: 'gambar',
  group: 'block',
  draggable: true,
  addOptions: () => ({ alamat: () => '' }),
  addAttributes: () => ({
    foto: { parseHTML: (el) => el.getAttribute('data-foto') },
    alt: { default: '' },
    title: { default: '' },
  }),
  parseHTML: () => [{ tag: 'img[data-foto]' }],
  renderHTML({ HTMLAttributes: { foto, ...lain } }) {
    return ['img', mergeAttributes(lain, { 'data-foto': foto, src: this.options.alamat(foto) })];
  },
});

const halamanSitus = [
  ['/armada/', 'Halaman Armada'],
  ['/layanan/', 'Halaman Layanan'],
  ['/profil/', 'Halaman Profil'],
  ['/kontak/', 'Halaman Kontak'],
];
function DialogTautan({ editor, artikel, tutup }: { editor: Editor; artikel: { judul: string; url: string }[]; tutup(): void }) {
  const lama = String(editor.getAttributes('link').href ?? '');
  const kosong = editor.state.selection.empty && !lama;
  const [href, setHref] = useState(lama);
  const [teks, setTeks] = useState('');
  const [galat, setGalat] = useState('');
  const pasang = () => {
    let h = href.trim();
    if (!h) return setGalat('Alamat tujuan belum diisi.');
    if (/^[^\s@/:]+@[^\s@]+\.[^\s@]+$/.test(h)) h = `mailto:${h}`;
    else if (!/^(https?:\/\/|\/|mailto:|tel:)/i.test(h)) h = `https://${h}`;
    if (/^https?:/i.test(h) && !/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(h)) return setGalat('Alamat belum benar. Salin alamat lengkapnya dari browser, diawali https://.');
    const c = editor.chain().focus();
    if (kosong) c.insertContent({ type: 'text', text: teks.trim() || h, marks: [{ type: 'link', attrs: { href: h } }] }).run();
    else c.extendMarkRange('link').setLink({ href: h }).run();
    tutup();
  };
  return (
    <Dialog
      judul="Tautan"
      tutup={tutup}
      aksi={
        <>
          <Tombol rupa="utama" onClick={pasang}>Pasang tautan</Tombol>
          {lama && <Tombol onClick={() => (editor.chain().focus().extendMarkRange('link').unsetLink().run(), tutup())}>Lepas tautan</Tombol>}
          <Tombol onClick={tutup}>Batal</Tombol>
        </>
      }
    >
      <form className="tumpuk" noValidate onSubmit={(e) => (e.preventDefault(), e.stopPropagation(), pasang())}>
        {kosong && (
          <Isian id="t-teks" label="Tulisan yang bisa diklik" bantuan="Contoh: lihat pilihan truk kami">
            <input id="t-teks" value={teks} onChange={(e) => setTeks(e.target.value)} />
          </Isian>
        )}
        <Isian id="t-pilih" label="Halaman di website ini">
          <select id="t-pilih" value={[...halamanSitus.map(([u]) => u), ...artikel.map((a) => a.url)].includes(href) ? href : ''} onChange={(e) => (setHref(e.target.value), setGalat(''))}>
            <option value="">Pilih halaman</option>
            {halamanSitus.map(([u, n]) => <option key={u} value={u}>{n}</option>)}
            <optgroup label="Artikel terbit">{artikel.map((a) => <option key={a.url} value={a.url}>{a.judul}</option>)}</optgroup>
          </select>
        </Isian>
        <Isian id="t-href" label="Atau alamat website lain" bantuan="Salin alamatnya dari browser. Contoh: https://www.contoh.com" galat={galat}>
          <input id="t-href" value={href} onChange={(e) => (setHref(e.target.value), setGalat(''))} />
        </Isian>
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

function Alat({ editor, artikel }: { editor: Editor; artikel: { judul: string; url: string }[] }) {
  const { foto } = useAlat();
  const [dialog, setDialog] = useState<'' | 'foto' | 'gantiFoto' | 'tautan'>('');
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive('heading', { level: 2 }), h3: e.isActive('heading', { level: 3 }), tebal: e.isActive('bold'), miring: e.isActive('italic'),
      poin: e.isActive('bulletList'), nomor: e.isActive('orderedList'), kutipan: e.isActive('blockquote'), tautan: e.isActive('link'),
      gambar: e.isActive('gambar'), tabel: e.isActive('table'), ket: e.getAttributes('gambar'), urung: e.can().undo(), ulang: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  const t = (label: string, ikon: string | null, aktif: boolean | null, klik: () => void, mati = false, pendek = false) => (
    <button key={label} type="button" title={label} aria-label={pendek ? label : undefined} aria-pressed={aktif ?? undefined} disabled={mati} onMouseDown={(e) => e.preventDefault()} onClick={klik}>
      {ikon && <Ikon nama={ikon} />}
      {!pendek && <span>{label}</span>}
    </button>
  );
  const pasangFoto = (id: string) => {
    const f = foto.find((x) => x.id === id);
    c().insertContent({ type: 'gambar', attrs: { foto: id, alt: f?.alt ?? '', title: '' } }).run();
  };
  return (
    <div className="alat-tulis">
      <div role="toolbar" aria-label="Bentuk tulisan">
        {t('Judul', null, s.h2, () => c().toggleHeading({ level: 2 }).run())}
        {t('Subjudul', null, s.h3, () => c().toggleHeading({ level: 3 }).run())}
        <i />
        {t('Tebal', 'tebal', s.tebal, () => c().toggleBold().run(), false, true)}
        {t('Miring', 'miring', s.miring, () => c().toggleItalic().run(), false, true)}
        <i />
        {t('Daftar poin', 'poin', s.poin, () => c().toggleBulletList().run())}
        {t('Daftar bernomor', 'nomor', s.nomor, () => c().toggleOrderedList().run())}
        {t('Kutipan', 'kutipan', s.kutipan, () => c().toggleBlockquote().run())}
        <i />
        {t('Tautan', 'tautan', s.tautan, () => setDialog('tautan'))}
        {t('Sisipkan gambar', 'foto', null, () => setDialog('foto'))}
        <i />
        {t('Urungkan', 'urung', null, () => c().undo().run(), !s.urung, true)}
        {t('Ulangi', 'ulang', null, () => c().redo().run(), !s.ulang, true)}
      </div>
      {s.gambar && (
        <div className="alat-tulis__konteks">
          <label>
            Keterangan di bawah gambar
            <input value={s.ket.title ?? ''} onChange={(e) => editor.commands.updateAttributes('gambar', { title: e.target.value })} placeholder="Boleh dikosongkan" />
          </label>
          <Tombol onClick={() => setDialog('gantiFoto')}>Ganti gambar</Tombol>
          <Tombol onClick={() => c().deleteSelection().run()}>Hapus gambar</Tombol>
        </div>
      )}
      {s.tabel && (
        <div className="alat-tulis__konteks">
          <span>Tabel:</span>
          <Tombol onClick={() => c().addRowAfter().run()}>Tambah baris</Tombol>
          <Tombol onClick={() => c().addColumnAfter().run()}>Tambah kolom</Tombol>
          <Tombol onClick={() => c().deleteRow().run()}>Hapus baris</Tombol>
          <Tombol onClick={() => c().deleteColumn().run()}>Hapus kolom</Tombol>
          <Tombol onClick={() => c().deleteTable().run()}>Hapus tabel</Tombol>
        </div>
      )}
      {dialog === 'foto' && <PilihFoto judul="Sisipkan gambar" pilih={pasangFoto} tutup={() => setDialog('')} />}
      {dialog === 'gantiFoto' && <PilihFoto judul="Ganti gambar" terpilih={s.ket.foto} pilih={(id) => editor.commands.updateAttributes('gambar', { foto: id, alt: foto.find((x) => x.id === id)?.alt ?? '' })} tutup={() => setDialog('')} />}
      {dialog === 'tautan' && <DialogTautan editor={editor} artikel={artikel} tutup={() => setDialog('')} />}
    </div>
  );
}

export function EditorIsi({ nilai, ubah, artikel, galat }: { nilai: string; ubah(html: string): void; artikel: { judul: string; url: string }[]; galat?: string }) {
  const { foto } = useAlat();
  const daftar = useRef<FotoAdmin[]>(foto);
  daftar.current = foto;
  const terakhir = useRef(nilai);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, codeBlock: false, strike: false, underline: false, horizontalRule: false, link: { openOnClick: false, autolink: true, defaultProtocol: 'https', HTMLAttributes: { target: null, rel: null } } }),
      TableKit.configure({ table: { resizable: false } }),
      Gambar.configure({ alamat: (id) => { const f = daftar.current.find((x) => x.id === id); return f ? (f.ukuran.find(([w]) => w >= 700) ?? f.ukuran[f.ukuran.length - 1])[1] : '/foto/kosong.svg'; } }),
    ],
    content: nilai,
    editorProps: { attributes: { id: 'f-isi', class: 'prosa-tulis', role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Isi artikel' } },
    onUpdate: ({ editor: e }) => {
      terakhir.current = e.isEmpty ? '' : e.getHTML().replace(/ src="[^"]*"/g, '');
      ubah(terakhir.current);
    },
  });
  // Isi diganti dari luar: versi lama atau cadangan dipakai lagi
  useEffect(() => {
    if (editor && nilai !== terakhir.current) {
      terakhir.current = nilai;
      editor.commands.setContent(nilai, { emitUpdate: false });
    }
  }, [nilai, editor]);
  return (
    <div className={`isian isian--editor ${galat ? 'isian--salah' : ''}`}>
      <p className="isian__label">Isi artikel</p>
      <p className="isian__bantuan">Tulis seperti di Word. Pakai tombol “Judul” untuk memisahkan pembahasan, supaya artikel punya daftar isi.</p>
      {galat && <p className="isian__galat"><Ikon nama="peringatan" />{galat}</p>}
      <div className="kotak-tulis">
        {editor ? <Alat editor={editor} artikel={artikel} /> : <div className="alat-tulis alat-tulis--memuat" />}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
