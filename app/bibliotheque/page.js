'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../components/AuthProvider';
import { getDramas } from '../../lib/dramas';
import { getFavoriteIds, getProgress } from '../../lib/library';
import { pad } from '../../lib/data';
import DramaCard from '../../components/DramaCard';
export default function Bibliotheque() {
  const { user, loading } = useAuth();
  const [dramas, setDramas] = useState([]); const [favs, setFavs] = useState([]); const [prog, setProg] = useState([]); const [busy, setBusy] = useState(true);
  useEffect(() => {
    if (!user) { setBusy(false); return; }
    setBusy(true);
    Promise.all([getDramas(), getFavoriteIds(user.id), getProgress(user.id)]).then(([d, f, p]) => { setDramas(d); setFavs(f); setProg(p); setBusy(false); });
  }, [user]);
  if (loading || busy) return <p className="p-8 text-center text-[#A1A1AA]">Chargement…</p>;
  if (!user) return (
    <div className="max-w-sm mx-auto px-4 pt-16 text-center">
      <h1 className="font-serif text-2xl font-extrabold">Votre bibliothèque</h1>
      <p className="mt-3 text-sm text-[#A1A1AA]">Connectez-vous pour retrouver vos favoris et reprendre vos lectures.</p>
      <Link href="/connexion" className="inline-block mt-6 px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]">Se connecter</Link>
    </div>
  );
  const inProgress = prog.map((p) => {
    const d = dramas.find((x) => x.id === p.drama_id);
    const ep = d?.episodes.find((e) => e.id === p.episode_id);
    return d && ep ? { d, ep, pct: p.scroll_percent } : null;
  }).filter(Boolean);
  const favDramas = dramas.filter((d) => favs.includes(d.id));
  return (
    <div className="max-w-6xl mx-auto px-4 pt-6">
      <h1 className="font-serif text-2xl font-extrabold">Votre bibliothèque</h1>
      <h2 className="font-serif text-lg font-bold mt-8 mb-3">Continuer la lecture</h2>
      {inProgress.length ? <div className="space-y-3">{inProgress.map(({ d, ep, pct }) => (
        <Link key={d.id} href={`/lire/${d.slug}/${ep.n}`} className="block p-4 rounded-2xl bg-[#1B1B22] border border-[#292933] hover:border-[#A855F7]/60">
          <p className="font-semibold text-sm">{d.title}</p>
          <p className="text-xs text-[#A1A1AA] mt-1">Ép. {pad(ep.n)} — {ep.title} · {pct}%</p>
          <div className="mt-3 h-1.5 rounded bg-[#0D0D12]"><div className="h-full rounded bg-gradient-to-r from-[#7C3AED] to-[#EC4899]" style={{ width: `${pct}%` }} /></div>
        </Link>))}</div> : <p className="text-sm text-[#A1A1AA]">Aucune lecture en cours. Ouvrez un épisode pour commencer.</p>}
      <h2 className="font-serif text-lg font-bold mt-10 mb-3">Mes favoris</h2>
      {favDramas.length ? <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">{favDramas.map((d) => <DramaCard key={d.id} drama={d} />)}</div>
        : <p className="text-sm text-[#A1A1AA]">Aucun favori pour le moment.</p>}
    </div>
  );
}
