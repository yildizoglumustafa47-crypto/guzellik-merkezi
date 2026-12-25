import { liste, sorgu, TURLER, Kayit } from '@/lib/db';
import { DEMO } from '@/lib/mode';
import { notFound } from 'next/navigation';
import { cikis, durum, giris, kaydet, sil, yonetici } from '../actions';

export const metadata = { title: 'Yönetim', robots: { index: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ t?: string; m?: string }> }) {
  if (DEMO) notFound();
  const { t = 'randevu', m } = await searchParams;
  const mesaj = m && <p role="status" className="kutu">{m}</p>;
  if (!(await yonetici())) return <section className="bolum"><h1>Yönetici girişi</h1>{mesaj}<form action={giris} className="form"><label>Şifre<input type="password" name="sifre" required autoComplete="current-password" /></label><button className="btn">Giriş yap</button></form></section>;
  const tur = Object.hasOwn(TURLER, t) ? TURLER[t] : undefined;
  const zorunluMu = (n: string) =>
    n === 'ad' ||
    (t === 'ayar' && n === 'isletme') ||
    (t === 'hizmet' && ['kategori', 'sure', 'fiyat'].includes(n)) ||
    (t === 'yorum' && n === 'metin');
  const Form = ({ k }: { k?: Kayit }) => <form action={kaydet} className="form">
    <input type="hidden" name="tur" value={t} /><input type="hidden" name="id" value={k?.id ?? ''} />
    {tur!.alanlar.map(([n, ad, tip]) => <label key={n}>{ad}{tip === 'area' ? <textarea name={n} defaultValue={k?.[n]} required={zorunluMu(n)} /> : tip === 'img' ? <input type="file" name={n} accept="image/jpeg,image/png,image/webp" /> : tip === 'check' ? <input type="checkbox" name={n} defaultChecked={!!k?.[n]} className="!w-auto ml-2" /> : <input name={n} type={t === 'kampanya' && n === 'bitis' ? 'date' : 'text'} defaultValue={k?.[n]} required={zorunluMu(n)} />}</label>)}
    <button className="btn">Kaydet</button></form>;
  return <section className="bolum"><h1>Yönetim paneli</h1>{mesaj}
    <nav className="flex flex-wrap gap-4 mb-8"><a className="alt" href="/admin">Randevular</a>{Object.entries(TURLER).map(([k, v]) => <a className="alt" key={k} href={`/admin?t=${k}`}>{v.ad}</a>)}<form action={cikis}><button className="alt">Çıkış</button></form></nav>
    {!tur ? <>{sorgu('SELECT * FROM randevu ORDER BY tarih DESC, saat').map(r => <article key={r.id} className="kutu"><b>{r.tarih} {r.saat}: {r.ad}</b><p>{r.hizmet}, {r.telefon}. {r.notu}</p><p>Durum: {r.durum}</p><div className="flex gap-2">{[['onaylı','Onayla'],['iptal','İptal et']].map(([d, ad]) => <form key={d} action={durum}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="durum" value={d} /><button className="btn">{ad}</button></form>)}</div></article>)}</>
      : <><h2>{tur.ad}</h2>{liste(t).map(k => <details key={k.id} className="kutu"><summary>{k.ad ?? k.isletme}</summary><Form k={k} />{t !== 'ayar' && <details><summary>Sil</summary><form action={sil}><input type="hidden" name="id" value={k.id} /><input type="hidden" name="tur" value={t} /><button className="btn ikincil">Kalıcı olarak sil</button></form></details>}</details>)}
        {t !== 'ayar' && <><h2>Yeni ekle</h2><Form /></>}</>}
  </section>;
}
