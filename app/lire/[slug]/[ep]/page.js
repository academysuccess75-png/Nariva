'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getDramaBySlug, getEpisodeContent } from '../../../../lib/dramas';
import { pad } from '../../../../lib/data';
import { getProgress, saveProgress } from '../../../../lib/library';
import { useAuth } from '../../../../components/AuthProvider';
const THEMES = { dark: 'bg-[#0D0D12] text-[#F5F3F0]', sepia: 'bg-[#F4ECD8] text-[#2C221E]', light: 'bg-[#FAFAFA] text-[#18181B]' };
export default function Reader() {
  const { slug, ep } = useParams(); const n = Number(ep);
  const { user, loading: authLoading } = useAuth();
  const [d, setD] = useState(null); const [ready, setReady] = useState(false);
  const [paras, setParas] = useState(null);
  const [theme, setTheme] = useState('dark'); const [size, setSize] = useState(18); const [pct, setPct] = useState(0);
  const e = d?.episodes.find((x) => x.n === n);
  const waitAuth = n > 1 && authLoading;
  const locked = n > 1 && !user;
  useEffect(() => { getDramaBySlug(slug).then((x) => { setD(x); setReady(true); }); }, [slug]);
  useEffect(() => {
    try { const p = JSON.parse(localStorage.getItem('nariva:prefs') || '{}'); if (p.theme) setTheme(p.theme); if (p.size) setSize(p.size); } catch {}
  }, []);
  useEffect(() => {
    setParas(null);
    if (!ready || !e || waitAuth || locked) return;
    let alive = true;
    getEpisodeContent(e.id).then((c) => { if (alive) setParas(c); });
    return () => { alive = false; };
  }, [ready, e?.id, waitAuth, locked]);
  useEffect(() => {
    if (!paras || !paras.length) return;
    try { const y = Number(localStorage.getItem(`nariva:scroll:${slug}:${n}`)); if (y) window.scrollTo(0, y); } catch {}
  }, [paras, slug, n]);
  useEffect(() => {
    if (!paras || !paras.length || !user || !d || !e) return;
    let local = 0; try { local = Number(localStorage.getItem(`nariva:scroll:${slug}:${n}`)); } catch {}
    if (local) return;
    getProgress(user.id).then((rows) => {
      const r = rows.find((x) => x.drama_id === d.id && x.episode_id === e.id);
      if (r && r.scroll_percent > 0) { const h = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, (h * r.scroll_percent) / 100); }
    });
  }, [paras, user, d, e, slug, n]);
  useEffect(() => { try { localStorage.setItem('nariva:prefs', JSON.stringify({ theme, size })); } catch {} }, [theme, size]);
  useEffect(() => {
    const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; setPct(h > 0 ? Math.min(100, Math.round((scrollY / h) * 100)) : 100);
      try { localStorage.setItem(`nariva:scroll:${slug}:${n}`, String(scrollY)); } catch {} };
    addEventListener('scroll', onScroll, { passive: true }); return () => removeEventListener('scroll', onScroll);
  }, [slug, n]);
  useEffect(() => {
    if (!user || !d || !e || !paras || !paras.length) return;
    const t = setTimeout(() => { saveProgress(user.id, d.id, e.id, pct); }, 1500);
    return () => clearTimeout(t);
  }, [pct, user, d, e, paras]);
  if (!ready || waitAuth) return <p className="p-8 text-center text-[#A1A1AA]">Chargement…</p>;
  if (!e) return <p className="p-8">Épisode introuvable. <Link href="/" className="underline">Retour à l’accueil</Link></p>;
  if (locked) {
    const back = encodeURIComponent(`/lire/${slug}/${n}`);
    return (
      <div className="min-h-screen bg-[#0D0D12] text-[#F5F3F0] flex items-center justify-center px-6">
        <div className="max-w-sm text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#EC4899] uppercase">Épisode {pad(n)} verrouillé</p>
          <h1 className="font-serif text-2xl font-extrabold mt-3">Vous voulez connaître la suite ?</h1>
          <p className="text-sm text-[#A1A1AA] mt-3">Créez un compte gratuit pour continuer « {d.title} » et enregistrer votre progression.</p>
          <Link href={`/connexion?mode=signup&next=${back}`} className="inline-block mt-6 px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]">Créer mon compte gratuit</Link>
          <Link href={`/connexion?next=${back}`} className="block mt-4 text-sm text-[#A855F7]">J’ai déjà un compte</Link>
          <Link href={`/drama/${slug}`} className="block mt-6 text-xs text-[#A1A1AA]">← Retour à la fiche</Link>
        </div>
      </div>
    );
  }
  if (paras === null) return <p className="p-8 text-center text-[#A1A1AA]">Chargement…</p>;
  const next = d.episodes.find((x) => x.n === n + 1);
  return (
    <div className={`min-h-screen ${THEMES[theme]}`}>
      <header className="sticky top-0 z-40 backdrop-blur border-b border-black/10 px-4 py-2">
        <div className="max-w-2xl mx-auto flex items-center justify-between text-sm">
          <Link href={`/drama/${slug}`}>← Fiche</Link><span className="font-semibold truncate px-2">Ép. {pad(n)} — {e.title}</span>
          <select value={theme} onChange={(x) => setTheme(x.target.value)} className="bg-transparent text-xs"><option value="dark">Nuit</option><option value="sepia">Sépia</option><option value="light">Clair</option></select>
        </div>
        <div className="max-w-2xl mx-auto mt-2 h-1 rounded bg-black/10"><div className="h-full rounded bg-gradient-to-r from-[#7C3AED] to-[#EC4899]" style={{ width: `${pct}%` }} /></div>
      </header>
      <article className="max-w-2xl mx-auto px-5 py-10">
        <div className="flex justify-end gap-2 mb-6 text-xs"><button onClick={() => setSize((s) => Math.max(15, s - 1))}>A-</button><span>{size}px</span><button onClick={() => setSize((s) => Math.min(24, s + 1))}>A+</button></div>
        <h1 className="font-serif text-2xl sm:text-4xl font-extrabold text-center mb-8">{e.title}</h1>
        {paras.length === 0
          ? <p className="text-center text-sm opacity-70">Cet épisode n’est pas disponible pour le moment.</p>
          : <div className="font-serif space-y-6 leading-[1.85]" style={{ fontSize: size }}>{paras.map((p, i) => <p key={i} className={p.startsWith('—') ? 'pl-3 border-l-2 border-[#A855F7]/50' : ''}>{p}</p>)}</div>}
        <div className="mt-12 text-center">{next
          ? <Link href={`/lire/${slug}/${next.n}`} className="inline-block px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]">{!user ? 'Lire la suite (compte gratuit)' : `Lire l’épisode ${pad(next.n)}`}</Link>
          : <Link href="/decouvrir" className="inline-block px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]">Découvrir une autre histoire</Link>}</div>
      </article>
    </div>
  );
}
