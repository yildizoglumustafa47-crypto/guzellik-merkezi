'use server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { DEMO } from '@/lib/mode';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  bugunTarih,
  calistir,
  gecerliTarih,
  guvenliJson,
  guvenliUrl,
  islem,
  liste,
  simdiSaat,
  tek,
  TURLER,
} from '@/lib/db';

const al = (f: FormData, k: string, n = 2000) => String(f.get(k) ?? '').trim().slice(0, n);

function yonlendir(yol: string, params?: Record<string, string | undefined>): never {
  if (!params) redirect(yol);
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) qs.set(k, v);
  }
  const sorguMetni = qs.toString();
  redirect(sorguMetni ? `${yol}?${sorguMetni}` : yol);
}

const gecerliGizliAyar = () => {
  const s = process.env.SESSION_SECRET ?? '';
  const p = process.env.ADMIN_PASSWORD ?? '';
  return s.length >= 32 && p.length >= 10;
};

const imza = (v: string) => {
  const s = process.env.SESSION_SECRET ?? '';
  const p = process.env.ADMIN_PASSWORD ?? '';
  if (s.length < 32 || p.length < 10) throw new Error('SESSION_SECRET (min 32) ve ADMIN_PASSWORD (min 10) tanımlı olmalı');
  return createHmac('sha256', `${s}\0${p}`).update(v).digest('hex');
};

const esit = (a: string, b: string) => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

const pozitifId = (ham: string): number | null => {
  if (!/^\d+$/.test(ham)) return null;
  const n = Number(ham);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

function gorselMimeTespit(buf: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
    buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a
  ) return 'image/png';
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) return 'image/webp';
  return null;
}

const benzersizKisitHatasi = (err: unknown) =>
  err instanceof Error && /UNIQUE constraint failed/i.test(err.message);

export async function yonetici() {
  if (DEMO || !gecerliGizliAyar()) return false;
  const ham = (await cookies()).get('oturum')?.value ?? '';
  const parcalar = ham.split('.');
  if (parcalar.length !== 2) return false;
  const [son, i] = parcalar;
  if (!/^\d+$/.test(son) || !i) return false;
  return Number(son) > Date.now() && esit(i, imza(son));
}

const koru = async () => {
  if (!(await yonetici())) yonlendir('/admin');
};

let hata = 0, kilit = 0;
export async function giris(f: FormData) {
  if (DEMO) yonlendir('/');
  if (!gecerliGizliAyar()) {
    yonlendir('/admin', { m: 'Sunucu yapılandırması eksik (SESSION_SECRET / ADMIN_PASSWORD).' });
  }
  const p = process.env.ADMIN_PASSWORD ?? '';
  if (Date.now() < kilit) {
    yonlendir('/admin', { m: 'Çok fazla deneme. 15 dakika bekleyin.' });
  }
  const girilen = String(f.get('sifre') ?? '').slice(0, 200);
  if (!girilen || !esit(imza(girilen), imza(p))) {
    if (++hata >= 5) { kilit = Date.now() + 9e5; hata = 0; }
    yonlendir('/admin', { m: 'Giriş yapılamadı.' });
  }
  hata = 0;
  kilit = 0;
  const son = String(Date.now() + 8 * 36e5);
  (await cookies()).set('oturum', `${son}.${imza(son)}`, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.SITE_URL?.startsWith('https') ?? false,
    path: '/',
    maxAge: 28800,
  });
  yonlendir('/admin');
}

export async function cikis() {
  (await cookies()).delete({ name: 'oturum', path: '/' });
  yonlendir('/admin');
}

export async function randevuAl(f: FormData) {
  if (DEMO) yonlendir('/randevu');
  if (al(f, 'site')) yonlendir('/randevu');
  const ad = al(f, 'ad', 100);
  const telefon = al(f, 'telefon', 18);
  const hizmet = al(f, 'hizmet', 200);
  const tarih = al(f, 'tarih', 10);
  const saat = al(f, 'saat', 5);
  const notu = al(f, 'notu', 500);
  const telefonRakamlari = telefon.replace(/\D/g, '');
  const bugun = bugunTarih();

  if (
    ad.length < 3 ||
    !/^[\d +()-]{10,18}$/.test(telefon) ||
    telefonRakamlari.length < 10 ||
    telefonRakamlari.length > 15 ||
    !liste('hizmet').some((h) => h.ad === hizmet) ||
    !gecerliTarih(tarih) ||
    tarih < bugun ||
    !/^(09|1[0-8]):(00|30)$/.test(saat) ||
    (tarih === bugun && saat <= simdiSaat()) ||
    !f.get('kvkk')
  ) {
    yonlendir('/randevu', { m: 'Lütfen bilgileri kontrol edin.' });
  }

  let sonuc: 'ok' | 'dolu' | 'tekrar' = 'ok';
  try {
    sonuc = islem(() => {
      if (tek("SELECT 1 FROM randevu WHERE tarih=? AND saat=? AND durum='onaylı'", tarih, saat)) {
        return 'dolu';
      }
      const mevcutBekleyen = tek(
        "SELECT 1 FROM randevu WHERE tarih=? AND saat=? AND durum='bekliyor' AND replace(replace(replace(replace(replace(telefon,' ',''),'+',''),'-',''),'(',''),')','')=?",
        tarih,
        saat,
        telefonRakamlari
      );
      if (mevcutBekleyen) return 'tekrar';
      calistir(
        "INSERT INTO randevu(ad,telefon,hizmet,tarih,saat,notu,durum) VALUES(?,?,?,?,?,?,'bekliyor')",
        ad,
        telefon,
        hizmet,
        tarih,
        saat,
        notu
      );
      return 'ok';
    });
  } catch (err) {
    if (benzersizKisitHatasi(err)) sonuc = 'dolu';
    else throw err;
  }

  if (sonuc === 'dolu') yonlendir('/randevu', { m: 'Bu saat dolu, başka bir saat seçin.' });
  if (sonuc === 'tekrar') yonlendir('/randevu', { m: 'Bu tarih ve saat için zaten bekleyen talebiniz var.' });
  yonlendir('/randevu', { m: 'Talebiniz alındı. Onay için sizi arayacağız.' });
}

export async function yorumYaz(f: FormData) {
  if (DEMO) yonlendir('/yorumlar');
  if (al(f, 'site')) yonlendir('/yorumlar');
  const ad = al(f, 'ad', 60);
  const metin = al(f, 'metin', 600);
  if (ad.length < 2 || metin.length < 10) {
    yonlendir('/yorumlar', { m: 'Adınızı ve en az 10 karakterlik yorumunuzu yazın.' });
  }
  calistir('INSERT INTO kayit(tur,veri) VALUES(?,?)', 'yorum', JSON.stringify({ ad, metin, onayli: '' }));
  yonlendir('/yorumlar', { m: 'Yorumunuz onaydan sonra yayınlanacak.' });
}

const MAX_GORSEL_BOYUT = 2 * 1024 * 1024;
const IZINLI_GORSEL = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function kaydet(f: FormData) {
  await koru();
  const tur = al(f, 'tur', 40);
  if (!Object.hasOwn(TURLER, tur)) yonlendir('/admin', { m: 'Geçersiz içerik türü.' });
  const t = TURLER[tur];

  const hamId = al(f, 'id', 20);
  let id: number | null = null;
  if (hamId !== '') {
    id = pozitifId(hamId);
    if (!id) yonlendir('/admin', { t: tur, m: 'Geçersiz kayıt kimliği.' });
  }

  let mevcutKayit: Record<string, any> | undefined;
  if (tur === 'ayar' && !id) {
    mevcutKayit = tek("SELECT id, veri FROM kayit WHERE tur='ayar' ORDER BY id LIMIT 1");
    if (mevcutKayit) id = Number(mevcutKayit.id);
  } else if (id) {
    mevcutKayit = tek('SELECT id, veri FROM kayit WHERE id=? AND tur=?', id, tur);
    if (!mevcutKayit) yonlendir('/admin', { t: tur, m: 'Kayıt bulunamadı.' });
  }

  const v: Record<string, any> = mevcutKayit ? { ...guvenliJson(String(mevcutKayit.veri)) } : {};
  delete v.id;

  for (const [k, , tip] of t.alanlar) {
    if (tip === 'img') {
      const d = f.get(k);
      if (d instanceof File && d.size > 0) {
        if (!IZINLI_GORSEL.has(d.type) || d.size > MAX_GORSEL_BOYUT) {
          yonlendir('/admin', { t: tur, m: 'Görsel JPG, PNG veya WebP ve en çok 2 MB olmalı.' });
        }
        const buf = Buffer.from(await d.arrayBuffer());
        const gercekMime = gorselMimeTespit(buf);
        if (!gercekMime || (d.type && gercekMime !== d.type)) {
          yonlendir('/admin', { t: tur, m: 'Geçersiz görsel dosyası. Yalnızca gerçek JPG, PNG veya WebP yükleyin.' });
        }
        v[k] = `data:${gercekMime};base64,${buf.toString('base64')}`;
      }
    } else if (tip === 'check') {
      v[k] = f.get(k) ? 'on' : '';
    } else {
      v[k] = al(f, k);
    }
  }

  if (tur === 'ayar') {
    if (!v.isletme) yonlendir('/admin', { t: tur, m: 'İşletme adı boş bırakılamaz.' });
    if (v.whatsapp) {
      const waRakam = String(v.whatsapp).replace(/\D/g, '');
      if (waRakam.length < 10 || waRakam.length > 15) {
        yonlendir('/admin', { t: tur, m: 'WhatsApp numarası geçerli değil (ör. 905551234567).' });
      }
      v.whatsapp = waRakam;
    }
    if (v.instagram) {
      const safe = guvenliUrl(v.instagram);
      if (!safe) {
        yonlendir('/admin', { t: tur, m: 'Instagram bağlantısı http:// veya https:// ile başlamalı.' });
      }
      v.instagram = safe;
    }
  } else if (tur === 'hizmet') {
    if (!v.ad || !v.kategori || !v.sure || !v.fiyat) {
      yonlendir('/admin', { t: tur, m: 'Hizmet adı, kategori, süre ve fiyat zorunludur.' });
    }
  } else if (tur === 'kampanya') {
    if (!v.ad) yonlendir('/admin', { t: tur, m: 'Kampanya başlığı zorunludur.' });
    if (v.bitis && !gecerliTarih(v.bitis)) {
      yonlendir('/admin', { t: tur, m: 'Kampanya bitiş tarihi YYYY-AA-GG biçiminde geçerli bir tarih olmalı.' });
    }
  } else if (tur === 'galeri') {
    if (!v.ad) yonlendir('/admin', { t: tur, m: 'Uygulama adı zorunludur.' });
  } else if (tur === 'personel') {
    if (!v.ad) yonlendir('/admin', { t: tur, m: 'Ad soyad zorunludur.' });
  } else if (tur === 'yorum') {
    if (!v.ad || !v.metin) yonlendir('/admin', { t: tur, m: 'Ad ve yorum metni zorunludur.' });
  }

  if (id) {
    const res = calistir('UPDATE kayit SET veri=? WHERE id=? AND tur=?', JSON.stringify(v), id, tur);
    if (Number(res.changes) === 0) yonlendir('/admin', { t: tur, m: 'Kayıt güncellenemedi.' });
  } else {
    calistir('INSERT INTO kayit(tur,veri) VALUES(?,?)', tur, JSON.stringify(v));
  }
  yonlendir('/admin', { t: tur, m: 'Kaydedildi.' });
}

export async function sil(f: FormData) {
  await koru();
  const tur = al(f, 'tur', 40);
  const id = pozitifId(al(f, 'id', 20));
  if (!Object.hasOwn(TURLER, tur) || tur === 'ayar' || !id) {
    yonlendir('/admin', { t: Object.hasOwn(TURLER, tur) ? tur : undefined, m: 'Silme işlemi geçersiz.' });
  }
  const res = calistir("DELETE FROM kayit WHERE id=? AND tur=? AND tur<>'ayar'", id, tur);
  yonlendir('/admin', { t: tur, m: Number(res.changes) > 0 ? 'Silindi.' : 'Kayıt bulunamadı.' });
}

export async function durum(f: FormData) {
  await koru();
  const d = al(f, 'durum', 20);
  const id = pozitifId(al(f, 'id', 20));
  if (!['onaylı', 'iptal'].includes(d) || !id) {
    yonlendir('/admin', { m: 'Geçersiz randevu işlemi.' });
  }

  let sonuc: 'ok' | 'yok' | 'cakisma' = 'ok';
  try {
    sonuc = islem(() => {
      const r = tek('SELECT id, tarih, saat FROM randevu WHERE id=?', id);
      if (!r) return 'yok';
      if (d === 'onaylı') {
        const cakisan = tek(
          "SELECT 1 FROM randevu WHERE tarih=? AND saat=? AND durum='onaylı' AND id<>?",
          r.tarih,
          r.saat,
          id
        );
        if (cakisan) return 'cakisma';
      }
      calistir('UPDATE randevu SET durum=? WHERE id=?', d, id);
      return 'ok';
    });
  } catch (err) {
    if (benzersizKisitHatasi(err)) sonuc = 'cakisma';
    else throw err;
  }

  if (sonuc === 'yok') yonlendir('/admin', { m: 'Randevu bulunamadı.' });
  if (sonuc === 'cakisma') yonlendir('/admin', { m: 'Bu saatte onaylı başka randevu var.' });
  yonlendir('/admin', { m: d === 'onaylı' ? 'Randevu onaylandı.' : 'Randevu iptal edildi.' });
}
