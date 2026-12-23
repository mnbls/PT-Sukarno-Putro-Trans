// Menyaring HTML dari editor artikel: hanya bentuk tulisan yang dikenal website yang disimpan.
import sanitize from 'sanitize-html';

export function bersihkanIsi(html: string): string {
  const hasil = sanitize(html, {
    allowedTags: ['p', 'h2', 'h3', 'strong', 'em', 'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'br', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    allowedAttributes: { a: ['href'], img: ['data-foto', 'alt', 'title'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowProtocolRelative: false,
    transformTags: { b: 'strong', i: 'em', h1: 'h2', h4: 'h3' },
    exclusiveFilter: (f) => f.tag === 'img' && !/^[a-z0-9-]{1,60}$/.test(f.attribs['data-foto'] ?? ''),
  })
    .replace(/<a>(.*?)<\/a>/gs, '$1')
    .replace(/ (?:colspan|rowspan)="1"/g, '')
    .replace(/<(td|th|li)><p>((?:(?!<\/?p>).)*)<\/p><\/\1>/gs, '<$1>$2</$1>')
    // Baris judul tabel dari editor belum memakai <thead>
    .replace(/<table>\s*<tbody>\s*(<tr>(?:\s*<th>(?:(?!<\/th>).)*<\/th>)+\s*<\/tr>)/gs, '<table><thead>$1</thead><tbody>')
    .replace(/(?:<p>(?:\s|&nbsp;|<br \/>)*<\/p>\s*)+$/g, '')
    .replace(/<p><\/p>/g, '');
  return hasil.trim();
}
export const adaIsi = (html: string) => Boolean(html.replace(/<(?!img)[^>]+>|&nbsp;/g, '').trim());
