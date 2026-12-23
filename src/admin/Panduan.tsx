// Kerangka dashboard untuk halaman yang isinya ditulis langsung di Astro.
import type { ComponentProps } from 'react';
import { Kerangka } from './Kerangka';
export default function Panduan({ kerangka, children }: { kerangka: Omit<ComponentProps<typeof Kerangka>, 'children'>; children?: ComponentProps<typeof Kerangka>['children'] }) {
  return <Kerangka {...kerangka}>{children}</Kerangka>;
}
