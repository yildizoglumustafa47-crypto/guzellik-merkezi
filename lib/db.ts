import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DEMO } from './mode';
import { demoAyar, demoHizmetler, demoDiger } from './demo-content';

export type Kayit = { id: number; [k: string]: any };
export type SorguSonucu = { changes: number | bigint; lastInsertRowid: number | bigint };

export const TURLER: Record<string, { ad: string; alanlar: [string, string, ('area' | 'img' | 'check')?][] }> = {
  ayar: { ad: 'Ana sayfa ve iletişim', alanlar: [['isletme','İşletme adı'],['baslik','Açılış başlığı'],['aciklama','Açılış metni','area'],['gorsel','Açılış görseli','img'],['hakkimizda','Hakkımızda','area'],['telefon','Telefon'],['whatsapp','WhatsApp (905…)'],['adres','Adres'],['saatler','Çalışma saatleri'],['instagram','Instagram bağlantısı']] },
  hizmet: { ad: 'Hizmetler ve fiyatlar', alanlar: [['ad','Ad'],['kategori','Kategori'],['aciklama','Açıklama','area'],['sure','Süre'],['fiyat','Fiyat'],['gorsel','Fotoğraf','img'],['one','Ana sayfada göster','check']] },
  kampanya: { ad: 'Kampanyalar', alanlar: [['ad','Başlık'],['aciklama','Açıklama','area'],['bitis','Son gün (YYYY-AA-GG)']] },
  galeri: { ad: 'Öncesi / sonrası', alanlar: [['ad','Uygulama'],['once','Önce','img'],['sonra','Sonra','img']] },
  personel: { ad: 'Ekip', alanlar: [['ad','Ad soyad'],['gorev','Görev'],['gorsel','Fotoğraf','img']] },
  yorum: { ad: 'Yorumlar', alanlar: [['ad','Ad'],['metin','Yorum','area'],['onayli','Yayında','check']] },
};

const VARSAYILAN_AYAR: Kayit = {
  id: 0,
  isletme: 'Lina Güzellik',
  baslik: 'Kendinize ayırdığınız saat.',
  aciklama: 'Cilt, kaş, kirpik ve tırnak bakımı. Size uygun günü seçin, randevunuzu biz onaylayalım.',
  hakkimizda: 'Örnek metin: İşletmenizin hikâyesini yönetim panelinden yazın.',
  telefon: '0500 000 00 00',
  whatsapp: '905000000000',
  adres: 'Örnek adres',
  saatler: 'Pazartesi–Cumartesi, 09.00–19.00',
  instagram: 'https://instagram.com/',
};

const globalDb = globalThis as typeof globalThis & { __guzellikDb?: DatabaseSync };

function db(): DatabaseSync {
  if (globalDb.__guzellikDb) return globalDb.__guzellikDb;
  const veriDizini = join(process.cwd(), 'data');
  if (!DEMO) mkdirSync(veriDizini, { recursive: true });
  const d = new DatabaseSync(DEMO ? ':memory:' : join(veriDizini, 'site.db'));
  d.exec(`PRAGMA busy_timeout=5000;
  PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS kayit(id INTEGER PRIMARY KEY, tur TEXT NOT NULL, veri TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS randevu(id INTEGER PRIMARY KEY, ad TEXT NOT NULL, telefon TEXT NOT NULL, hizmet TEXT NOT NULL, tarih TEXT NOT NULL, saat TEXT NOT NULL, notu TEXT DEFAULT '', durum TEXT DEFAULT 'bekliyor');`);
  try {
    d.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_randevu_onayli_slot ON randevu(tarih, saat) WHERE durum='onaylı'");
  } catch (err) {
    console.warn('Onaylı randevu tekillik indeksi oluşturulamadı (mevcut çakışan kayıtları kontrol edin):', err);
  }
  if (DEMO && !d.prepare('SELECT 1 FROM kayit LIMIT 1').get()) {
    const ekle = (tur: string, veri: object) => d.prepare('INSERT INTO kayit(tur,veri) VALUES(?,?)').run(tur, JSON.stringify(veri));
    ekle('ayar', demoAyar);
    demoHizmetler.forEach(h => ekle('hizmet', { ...h, one: 'on' }));
    Object.entries(demoDiger).forEach(([tur, kayitlar]) => kayitlar.forEach(k => ekle(tur, k)));
  }
  if (!d.prepare('SELECT 1 FROM kayit LIMIT 1').get()) {
    const { id: _id, ...ayarVerisi } = VARSAYILAN_AYAR;
    const e = (t: string, v: object) => d.prepare('INSERT INTO kayit(tur,veri) VALUES(?,?)').run(t, JSON.stringify(v));
    e('ayar', ayarVerisi);
    for (const [ad, kategori, sure, fiyat] of [['Cilt Bakımı','Cilt','60 dk','1.200 TL'],['Lazer Epilasyon','Epilasyon','45 dk','900 TL'],['Kaş Tasarımı','Kaş ve kirpik','30 dk','350 TL'],['İpek Kirpik','Kaş ve kirpik','90 dk','1.100 TL'],['Manikür','El ve ayak','45 dk','400 TL'],['Pedikür','El ve ayak','60 dk','500 TL'],['Protez Tırnak','El ve ayak','120 dk','1.000 TL']])
      e('hizmet', { ad, kategori, sure, fiyat, aciklama: `Örnek içerik: ${ad} uygulaması, ön görüşmede ihtiyacınıza göre planlanır.`, one: 'on' });
  }
  globalDb.__guzellikDb = d;
  return d;
}

export const guvenliJson = (ham: string): Record<string, any> => {
  try {
    const veri = JSON.parse(ham);
    return veri && typeof veri === 'object' ? veri : {};
  } catch {
    return {};
  }
};

export const sorgu = (s: string, ...p: SQLInputValue[]): Record<string, any>[] =>
  db().prepare(s).all(...p) as Record<string, any>[];

export const tek = (s: string, ...p: SQLInputValue[]): Record<string, any> | undefined =>
  db().prepare(s).get(...p) as Record<string, any> | undefined;

export const calistir = (s: string, ...p: SQLInputValue[]): SorguSonucu =>
  db().prepare(s).run(...p);

export function islem<T>(fn: () => T): T {
  const d = db();
  d.exec('BEGIN IMMEDIATE');
  try {
    const sonuc = fn();
    d.exec('COMMIT');
    return sonuc;
  } catch (err) {
    try { d.exec('ROLLBACK'); } catch {}
    throw err;
  }
}

export const liste = (tur: string): Kayit[] =>
  sorgu('SELECT id, veri FROM kayit WHERE tur=? ORDER BY id', tur)
    .map((r) => ({ ...guvenliJson(String(r.veri)), id: Number(r.id) }));

export const ayar = (): Kayit => liste('ayar')[0] ?? VARSAYILAN_AYAR;

export const bugunTarih = (): string =>
  new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });

export const simdiSaat = (): string =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());

export function gecerliTarih(t: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const [y, m, g] = t.split('-').map(Number);
  if (m < 1 || m > 12 || g < 1 || g > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, g));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === g;
}

export function guvenliUrl(u?: string): string {
  if (!u) return '';
  try {
    const parsed = new URL(u);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export const temizTelefonWa = (v?: string): string => String(v ?? '').replace(/\D/g, '');
