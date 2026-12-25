import { notFound } from 'next/navigation';
import { ayar, bugunTarih, liste, temizTelefonWa } from '@/lib/db';
import { randevuAl } from '../actions';
import { DEMO } from '@/lib/mode';
import { DemoForm } from '../demo-form';
import { Galeri, Gorsel, Hizmetler, Iletisim, Kampanyalar, Yorumlar } from '../parcalar';

const AD: Record<string, string> = { hizmetler: 'Hizmetlerimiz', fiyatlar: 'Fiyat listesi', kampanyalar: 'Kampanyalar', galeri: DEMO ? 'Bakım galerisi' : 'Öncesi ve sonrası', hakkimizda: 'Hakkımızda', ekip: 'Ekibimiz', yorumlar: DEMO ? 'Örnek yorumlar' : 'Müşteri yorumları', iletisim: 'İletişim', randevu: 'Randevu alın', kvkk: 'KVKK ve gizlilik' };
export function generateStaticParams() { return Object.keys(AD).map(sayfa => ({ sayfa })); }
type P = { params: Promise<{ sayfa: string }>; searchParams: Promise<{ m?: string; h?: string }> };
export async function generateMetadata({ params }: P) { const { sayfa } = await params; if (!Object.hasOwn(AD, sayfa)) return {}; return { title: AD[sayfa], description: `${ayar().isletme}: ${AD[sayfa]}` }; }

export default async function Sayfa({ params, searchParams }: P) {
  const { sayfa } = await params;
  const { m, h } = DEMO ? { m: undefined, h: undefined } : await searchParams;
  if (!Object.hasOwn(AD, sayfa)) notFound();
  const a = ayar(), l = liste('hizmet');
  const saatler = Array.from({ length: 20 }, (_, i) => `${String(9 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
  return <section className="bolum"><p className="ust-etiket">{a.isletme}</p><h1 className="sayfa-baslik">{DEMO && sayfa === 'galeri' ? 'Bakım galerisi' : AD[sayfa]}</h1>{m && <p role="status" className="kutu">{m}</p>}
    {sayfa === 'hizmetler' && [...new Set(l.map(x => x.kategori))].map(k => <div key={k}><h2>{k}</h2><div className="izgara">{l.filter(x => x.kategori === k).map(x => <a key={x.id} href={`/hizmetler/${x.id}`}><Gorsel src={x.gorsel} alt={x.ad} c="aspect-[4/3]" /><h3>{x.ad}</h3><p>{x.sure}, {x.fiyat}</p></a>)}</div></div>)}
    {sayfa === 'fiyatlar' && <Hizmetler l={l} />}
    {sayfa === 'kampanyalar' && <Kampanyalar />}
    {sayfa === 'galeri' && <Galeri />}
    {sayfa === 'hakkimizda' && <p className="text-2xl max-w-3xl whitespace-pre-line">{a.hakkimizda}</p>}
    {sayfa === 'ekip' && (liste('personel').length ? <div className="izgara">{liste('personel').map(p => <figure key={p.id}><Gorsel src={p.gorsel} alt={p.ad} c="aspect-[3/4]" /><h3>{p.ad}</h3><figcaption>{p.gorev}{DEMO && <small className="blok-not">Temsili görsel · örnek rol</small>}</figcaption></figure>)}</div> : <p>Ekip bilgileri yakında eklenecek.</p>)}
    {sayfa === 'yorumlar' && <Yorumlar form />}
    {sayfa === 'iletisim' && <Iletisim a={a} />}
    {sayfa === 'randevu' && (DEMO ? <DemoForm kind="randevu" services={l.map(x => x.ad)} /> : <form action={randevuAl} className="form">
      <label>Ad soyad<input name="ad" required minLength={3} maxLength={100} autoComplete="name" /></label>
      <label>Telefon<input name="telefon" type="tel" required pattern="[0-9 +\(\)\-]{10,18}" autoComplete="tel" /></label>
      <label>Hizmet<select name="hizmet" defaultValue={h}>{l.map(x => <option key={x.id}>{x.ad}</option>)}</select></label>
      <label>Tarih<input name="tarih" type="date" required min={bugunTarih()} /></label>
      <label>Saat<select name="saat">{saatler.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Açıklama<textarea name="notu" maxLength={500} /></label>
      <label className="!flex gap-2"><input type="checkbox" name="kvkk" required className="!w-auto" /><span><a className="alt" href="/kvkk" target="_blank" rel="noopener noreferrer">KVKK metnini</a> okudum.</span></label>
      <input name="site" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="btn">Randevu talebi gönder</button>
      <a className="alt" href={`https://wa.me/${temizTelefonWa(a.whatsapp)}?text=${encodeURIComponent(`Merhaba, ${h ?? 'bir bakım'} için randevu almak istiyorum.`)}`}>WhatsApp ile yazın</a></form>)}
    {sayfa === 'kvkk' && (DEMO ? <div className="iletisim-kart"><p>Bu tanıtım demosunda formlar sunucuya veri göndermez. Randevu ve yorum oluşturulmaz. Gerçek kişisel bilgi girmeyin.</p><p>Yayın altyapısının teknik erişim kayıtları hosting sağlayıcısının ayarlarına bağlıdır.</p></div> : <div className="max-w-2xl space-y-3"><p><b>Taslak metin; yayından önce bir hukukçuya onaylatın.</b></p><p>Veri sorumlusu {a.isletme} ({a.adres}). Ad, telefon ve randevu bilgileriniz yalnızca randevunuzu planlamak ve sizinle iletişim kurmak için işlenir.</p><p>KVKK’nın 11. maddesindeki erişim, düzeltme ve silme haklarınız için {a.telefon} numarasından bize ulaşabilirsiniz.</p></div>)}
  </section>;
}
