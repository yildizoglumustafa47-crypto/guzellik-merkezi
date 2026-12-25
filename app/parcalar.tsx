import Link from 'next/link';
import { bugunTarih, Kayit, liste } from '@/lib/db';
import { DEMO } from '@/lib/mode';
import { yorumYaz } from './actions';
import { DemoForm } from './demo-form';

export const Gorsel = ({ src, alt, c = '' }: { src?: string; alt: string; c?: string }) =>
  src ? <img src={src} alt={alt} loading={c === 'acilis-gorsel' ? 'eager' : 'lazy'} className={'gorsel ' + c} />
      : <div role="img" aria-label={alt} className={'bos ' + c} />;

export const Hizmetler = ({ l }: { l: Kayit[] }) => (
  <ul className="hizmet-listesi">{l.map(h => <li key={h.id}><Link href={'/hizmetler/' + h.id} className="satir">
    {h.gorsel && <Gorsel src={h.gorsel} alt="" c="satir-foto" />}
    <span className="satir-ad"><b>{h.ad}</b><small>{h.kategori} · {h.sure}</small></span><span className="fiyat">{h.fiyat} <span aria-hidden>↗</span></span>
  </Link></li>)}</ul>);

export const Kampanyalar = () => {
  const l = liste('kampanya').filter(k => !k.bitis || k.bitis >= bugunTarih());
  return l.length ? <div className="izgara">{l.map((k, i) => <article key={k.id} className="kutu kampanya"><span className="ust-etiket">PAKET 0{i + 1}</span><h3>{k.ad}</h3><p>{k.aciklama}</p>{k.bitis && <small>Son gün: {k.bitis}</small>}<Link href="/randevu" className="alt">Randevu demosu →</Link></article>)}</div> : <p>Şu anda aktif kampanya yok.</p>;
};
export const Galeri = () => {
  const l = liste('galeri');
  if (DEMO) return <><p className="bolum-aciklama">Aşağıdaki stok fotoğraflar bakım ortamını temsil eder. Uygulama sonucu göstermez.</p>
    <div className="galeri-izgara">{l.flatMap(g => [<figure key={g.id + '-a'}><Gorsel src={g.once} alt={g.ad + ' · temsili kare'} c="galeri-foto" /><figcaption>{g.ad} · 01</figcaption></figure>,
      <figure key={g.id + '-b'}><Gorsel src={g.sonra} alt={g.ad + ' · temsili kare'} c="galeri-foto" /><figcaption>{g.ad} · 02</figcaption></figure>])}</div></>;
  return l.length ? <div className="izgara">{l.map(g => <figure key={g.id}><div className="grid grid-cols-2 gap-1"><Gorsel src={g.once} alt={g.ad + ' öncesi'} c="aspect-[3/4]" /><Gorsel src={g.sonra} alt={g.ad + ' sonrası'} c="aspect-[3/4]" /></div><figcaption>{g.ad}: solda önce, sağda sonra</figcaption></figure>)}</div> : <p>Fotoğraflar yakında eklenecek.</p>;
};
export const Yorumlar = ({ form }: { form?: boolean }) => {
  const l = liste('yorum').filter(y => y.onayli);
  return <>{DEMO && <p className="bolum-aciklama">Bu metinler örnek yorumlardır ve gerçek müşteri deneyimlerini yansıtmaz.</p>}
    {l.length ? <div className="izgara">{l.map(y => <blockquote key={y.id} className="kutu yorum"><span aria-hidden>“</span><p>“{y.metin}”</p><footer>{y.ad}</footer></blockquote>)}</div> : <p>Henüz yayınlanmış yorum yok.</p>}
    {form && (DEMO ? <DemoForm kind="yorum" /> : <form action={yorumYaz} className="form"><label>Adınız<input name="ad" required minLength={2} maxLength={60} /></label><label>Yorumunuz<textarea name="metin" required minLength={10} maxLength={600} /></label><input name="site" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="btn">Yorumu gönder</button></form>)}</>;
};
export const Iletisim = ({ a }: { a: Kayit }) => DEMO ?
  <div className="iletisim-kart"><p><b>Örnek konum</b> · {a.adres}</p><p><b>Örnek çalışma saatleri</b> · {a.saatler}</p><p>Bu demo gerçek bir işletmeye bağlanmaz. Telefon ve WhatsApp yönlendirmesi bulunmaz.</p><Link className="alt" href="/randevu">Randevu arayüzünü inceleyin →</Link></div> :
  <address className="not-italic space-y-2"><p>{a.adres}</p><p>{a.saatler}</p><p><a className="alt" href={'tel:' + a.telefon.replace(/\s/g, '')}>{a.telefon}</a></p>
  <p><a className="alt" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a.adres)}>Haritada aç</a></p></address>;
