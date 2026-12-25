export const dynamic = 'force-static';
import { siteUrl } from '@/lib/mode';
export default function robots() { const url = siteUrl(); return { rules: { userAgent: '*', disallow: '/admin' }, ...(url ? { sitemap: url + '/sitemap.xml' } : {}) }; }
