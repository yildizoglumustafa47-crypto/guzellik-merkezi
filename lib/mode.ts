export const DEMO = process.env.DEMO_MODE !== 'false';
export function siteUrl(): string {
  const value = process.env.SITE_URL?.trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.pathname !== '/' || url.search || url.hash || url.username || url.password) return '';
    return url.origin;
  } catch { return ''; }
}
