import Link from 'next/link';
import { ayar, guvenliUrl, liste, temizTelefonWa } from '@/lib/db';
import { DEMO } from '@/lib/mode';
import { Galeri, Gorsel, Hizmetler, Iletisim, Kampanyalar, Yorumlar } from './parcalar';

export default function Ana() {
  const a = ayar(), h = liste('hizmet'), ig = guvenliUrl(a.instagram);
  return <>
    <section className="acilis">
      <div className="acilis-metin"><p className="ust-etiket"><span /> GÜZELLİK ATÖLYESİ</p>
        <h1>{a.baslik}</h1><p>{a.aciklama}</p>
        <div className="dugmeler"><Link href="/randevu" className="btn">Randevu deneyimini keşfet ↗</Link>
        <Link href="/hizmetler" className="btn ikincil">Hizmetleri keşfet</Link>
        {!DEMO && a.whatsapp && <a href={'https://wa.me/' + temizTelefonWa(a.whatsapp)} className="btn ikincil">WhatsApp</a>}</div>
        {DEMO && <p className="ince-not">Örnek fiyatlar ve hizmetlerle hazırlanmış tanıtım sitesi.</p>}
      </div>
      <div className="acilis-foto"><Gorsel src={a.gorsel} alt="Temsili cilt bakım uygulaması" c="acilis-gorsel" /><span className="foto-not">BAKIM DENEYİMİ · TEMSİLİ GÖRSEL</span></div>
    </section>
    <section className="bolum"><p className="ust-etiket">HİZMETLER</p><h2>Öne çıkan bakımlar</h2><Hizmetler l={h.filter(x => x.one).slice(0,4)} /><Link className="alt" href="/hizmetler">Tüm hizmetleri görün →</Link></section>
    <section className="bolum koyu"><p className="ust-etiket">ATÖLYE</p><h2>Hakkımızda</h2><p className="buyuk-metin">{a.hakkimizda}</p><Link className="alt" href="/hakkimizda">Devamını okuyun →</Link></section>
    <section className="bolum"><p className="ust-etiket">GALERİ</p><h2>Bakım kareleri</h2><Galeri /></section>
    <section className="bolum pudra"><p className="ust-etiket">PAKETLER</p><h2>Kampanyalar</h2><Kampanyalar /></section>
    <section className="bolum"><p className="ust-etiket">DENEYİM</p><h2>{DEMO ? 'Örnek yorumlar' : 'Sizden gelenler'}</h2><Yorumlar /><Link className="alt" href="/yorumlar">Yorum sayfası →</Link></section>
    {!DEMO && ig && <section className="bolum"><h2>Instagram</h2><a className="alt" href={ig} target="_blank" rel="noopener noreferrer">Instagram’da görün</a></section>}
    <section className="bolum pudra"><h2>Bize ulaşın</h2><Iletisim a={a} /><Link href="/iletisim" className="alt">İletişim sayfası →</Link></section>
  </>;
}
