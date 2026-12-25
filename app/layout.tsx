import './globals.css';
import { connection } from 'next/server';
import Link from 'next/link';
import { CalendarDays, MessageCircle } from 'lucide-react';
import { ayar, temizTelefonWa } from '@/lib/db';
import { DEMO } from '@/lib/mode';
import { MobileMenu } from './mobile-menu';

export const generateMetadata = () => {
  const a = ayar();
  return { title: { default: a.isletme, template: '%s | ' + a.isletme }, description: a.aciklama };
};
const menu = [['hizmetler','Hizmetler'],['fiyatlar','Fiyatlar'],['kampanyalar','Kampanyalar'],['galeri','Galeri'],['hakkimizda','Hakkımızda'],['ekip','Ekibimiz'],['yorumlar','Yorumlar'],['iletisim','İletişim']];

export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!DEMO) await connection();
  const a = ayar();
  const wa = 'https://wa.me/' + temizTelefonWa(a.whatsapp);
  const Links = () => <>{menu.map(([y, ad]) => <Link key={y} href={'/' + y}>{ad}</Link>)}</>;
  return <html lang="tr"><body>
    <a className="skip" href="#icerik">İçeriğe geç</a>
    <header className="ust">
      <Link href="/" className="logo"><span className="marka-isaret">✳</span><span>{a.isletme}<small>BAKIM & ESTETİK</small></span></Link>
      <nav className="masa-menu" aria-label="Ana menü"><Links /></nav>
      <MobileMenu links={menu} />
      <Link href="/randevu" className="btn ust-randevu"><CalendarDays size={17} /> Randevu al</Link>
    </header>
    {DEMO && <div className="demo-bant"><span>◈</span> Tanıtım demosu <span className="demo-ayrac">·</span> Örnek işletme ve içerikler</div>}
    <main id="icerik">{children}</main>
    <footer className="alt-bilgi">
      <div><p className="logo">{a.isletme}</p><p>{a.adres}</p><p>{a.saatler}</p></div>
      <div><Link href="/iletisim">İletişim</Link><br /><Link href="/kvkk">Gizlilik</Link></div>
      {DEMO && <p>Tanıtım amaçlı örnek site. Görseller temsilidir.</p>}
    </footer>
    <div className="sabit">{!DEMO && a.whatsapp && <a href={wa} className="btn ikincil"><MessageCircle size={18} />WhatsApp</a>}<Link href="/randevu" className="btn"><CalendarDays size={18} />Randevu al</Link></div>
  </body></html>;
}
