export const dynamic = 'force-static';
import { liste } from '@/lib/db';
import { siteUrl } from '@/lib/mode';
export default function sitemap() {
  const s = siteUrl();
  if (!s) return [];
  return ['', 'hizmetler', 'fiyatlar', 'kampanyalar', 'galeri', 'hakkimizda', 'ekip', 'yorumlar', 'iletisim', 'randevu', 'kvkk', ...liste('hizmet').map(h => `hizmetler/${h.id}`)].map(y => ({ url: `${s}/${y}` }));
}
