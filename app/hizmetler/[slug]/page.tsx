import Link from 'next/link';
import { notFound } from 'next/navigation';
import { liste } from '@/lib/db';
import { Gorsel } from '../../parcalar';

export function generateStaticParams() { return liste('hizmet').map(h => ({ slug: String(h.id) })); }

type P = { params: Promise<{ slug: string }> };
const bul = async ({ params }: P) => { const { slug } = await params; return liste('hizmet').find(h => String(h.id) === slug) ?? notFound(); };
export async function generateMetadata(p: P) { const h = await bul(p); return { title: h.ad, description: h.aciklama }; }
export default async function Detay(p: P) {
  const h = await bul(p);
  return <section className="acilis"><div><h1>{h.ad}</h1><p>{h.aciklama}</p><p><b>{h.fiyat}</b>, {h.sure}</p><Link className="btn" href={`/randevu?h=${encodeURIComponent(h.ad)}`}>Randevu al</Link></div><Gorsel src={h.gorsel} alt={h.ad} c="acilis-gorsel" /></section>;
}
