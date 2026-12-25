'use client';
import { useEffect, useState, type FormEvent } from 'react';

export function DemoForm({ kind, services = [], selected = '' }: { kind: 'randevu' | 'yorum'; services?: string[]; selected?: string }) {
  const [sent, setSent] = useState(false);
  const [chosen, setChosen] = useState(selected);
  useEffect(() => { const h = new URLSearchParams(window.location.search).get('h') ?? selected; if (services.includes(h)) setChosen(h); }, [selected, services]);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.currentTarget.reset();
    setSent(true);
  }
  return <form className="form" onSubmit={submit} autoComplete="off">
    <p className="demo-not">Bu form yalnızca arayüzü göstermek içindir. Gerçek kişisel bilgi girmeyin.</p>
    {kind === 'randevu' ? <>
      <label>Örnek ad soyad<input required minLength={3} maxLength={100} placeholder="Örnek Kullanıcı" /></label>
      <label>Örnek telefon<input type="tel" required minLength={10} maxLength={18} placeholder="000 000 00 00" /></label>
      <label>Hizmet<select value={services.includes(chosen) ? chosen : services[0]} onChange={e => setChosen(e.target.value)}>{services.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Tarih<input type="date" required /></label>
      <label>Saat<select>{Array.from({length:20}, (_, i) => { const s = String(9 + (i >> 1)).padStart(2,'0') + ':' + (i % 2 ? '30' : '00'); return <option key={s}>{s}</option>; })}</select></label>
      <label>Açıklama<textarea maxLength={500} placeholder="İsteğe bağlı örnek not" /></label>
      <label className="onay"><input type="checkbox" required /> Bunun bir demo olduğunu anladım.</label>
    </> : <>
      <label>Örnek ad<input required minLength={2} maxLength={60} placeholder="Örnek Kullanıcı" /></label>
      <label>Örnek yorum<textarea required minLength={10} maxLength={600} /></label>
    </>}
    <button className="btn" type="submit">{kind === 'randevu' ? 'Demo talebini dene' : 'Demo yorumunu dene'}</button>
    {sent && <p className="demo-sonuc" role="status">{kind === 'randevu' ? 'Demo tamamlandı. Randevu oluşturulmadı ve bilgiler kaydedilmedi.' : 'Demo tamamlandı. Yorum yayınlanmadı ve bilgiler kaydedilmedi.'}</p>}
  </form>;
}
