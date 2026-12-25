'use client';
import Link from 'next/link';
import { useRef } from 'react';
export function MobileMenu({ links }: { links: string[][] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => { if (ref.current) ref.current.open = false; };
  return <details ref={ref} className="mobil-menu"><summary>Menü <span aria-hidden>⌄</span></summary>
    <nav className="acilan" aria-label="Mobil menü">{[...links, ['randevu','Randevu al']].map(([path, label]) =>
      <Link onClick={close} key={path} href={'/' + path}>{label}</Link>)}</nav></details>;
}
