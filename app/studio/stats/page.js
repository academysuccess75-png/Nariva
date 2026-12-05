'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../components/AuthProvider';

const box = 'p-4 rounded-2xl bg-[#1B1B22] border border-[#292933]';
const fmt = (iso) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Stats() {
  const { user, loading } = useAuth();
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    setBusy(true);
    const { data, error } = await supabase.rpc('admin_stats');
    setBusy(false);
    if (error) { setErr(error.message); setS(null); } else { setS(data); setErr(''); }
  }
  useEffect(() => { if (user) load(); }, [user]);

  if (loading) return <p className="p-8 text-center text-[#A1A1AA]">Chargement…</p>;
  if (!user) return <p className="p-8 text-center">Connectez-vous d’abord. <Link href="/connexion" className="underline text-[#A855F7]">Connexion</Link></p>;
  if (err.includes('forbidden')) return <p className="p-8 text-center text-[#A1A1AA]">Accès réservé à l’équipe NARIVA.</p>;
  if (err) return (
    <div className="p-8 text-center text-sm">
      <p className="text-[#EC4899]">{err}</p>
      <p className="mt-2 text-[#A1A1AA]">Si le message parle d’une fonction introuvable, lancez d’abord le script SQL des statistiques dans Supabase.</p>
    </div>
  );
  if (!s) return <p className="p-8 text-center text-[#A1A1AA]">Chargement des statistiques…</p>;

  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (13 - i)); return d.toISOString().slice(0, 10); });
  const counts = days.map((day) => Number((s.signups_daily.find((x) => x.day === day) || {}).n || 0));
  const max = Math.max(1, ...counts);
  const total14 = counts.reduce((a, b) => a + b, 0);
  const byTitle = {};
  s.drop_off.forEach((r) => { (byTitle[r.title] = byTitle[r.title] || []).push(r); });
  const cards = [
    ['Inscrits au total', s.users_total],
    ['Aujourd’hui', s.users_today],
    ['7 derniers jours', s.users_7d],
    ['30 derniers jours', s.users_30d],
    ['Lecteurs actifs (7 j)', s.readers_7d],
    ['Favoris', s.favorites_total],
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6 pb-10">
      <Link href="/studio" className="text-xs text-[#A1A1AA]">← Studio</Link>
      <div className="flex items-center justify-between mt-2">
        <h1 className="font-serif text-2xl font-extrabold">Statistiques</h1>
        <button onClick={load} disabled={busy} className="text-xs px-3 py-1.5 rounded-lg border border-[#292933]">{busy ? '…' : 'Actualiser'}</button>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-5">{cards.map(([label, value]) => (
        <div key={label} className={box}>
          <p className="text-2xl font-extrabold font-serif">{value}</p>
          <p className="text-xs text-[#A1A1AA] mt-1">{label}</p>
        </div>))}</div>

      <h2 className="font-serif text-lg font-bold mt-8">Inscriptions (14 derniers jours)</h2>
      <div className={`${box} mt-3`}>
        <p className="text-xs text-[#A1A1AA]">{total14} inscription{total14 > 1 ? 's' : ''} sur la période</p>
        <div className="flex items-end gap-1 h-24 mt-3">{counts.map((n, i) => (
          <div key={i} className="flex-1 flex flex-col justify-end h-full" title={`${days[i]} : ${n}`}>
            <div className="w-full rounded-t bg-gradient-to-t from-[#7C3AED] to-[#EC4899]" style={{ height: `${(n / max) * 100}%`, minHeight: n ? 4 : 2, opacity: n ? 1 : 0.25 }} />
          </div>))}</div>
        <div className="flex justify-between text-[10px] text-[#A1A1AA] mt-2"><span>{days[0].slice(5)}</span><span>{days[13].slice(5)}</span></div>
      </div>

      <h2 className="font-serif text-lg font-bold mt-8">Par histoire</h2>
      <div className="mt-3 space-y-3">{s.by_drama.length === 0 && <p className="text-sm text-[#A1A1AA]">Aucune histoire.</p>}
        {s.by_drama.map((d) => (
          <div key={d.title} className={box}>
            <p className="font-semibold text-sm">{d.title}</p>
            <p className="text-xs text-[#A1A1AA] mt-1">{d.readers} lecteur{d.readers > 1 ? 's' : ''} inscrit{d.readers > 1 ? 's' : ''} · {d.favorites} favori{d.favorites > 1 ? 's' : ''}</p>
            {byTitle[d.title] && (
              <div className="mt-3 pt-3 border-t border-[#292933]">
                <p className="text-[11px] text-[#A1A1AA] mb-2">Dernier épisode atteint</p>
                {byTitle[d.title].map((r) => (
                  <div key={r.number} className="flex items-center gap-2 text-xs mb-1">
                    <span className="w-12 text-[#A1A1AA]">Ép. {r.number}</span>
                    <div className="flex-1 h-2 rounded bg-[#0D0D12]"><div className="h-full rounded bg-gradient-to-r from-[#7C3AED] to-[#EC4899]" style={{ width: `${Math.min(100, (r.n / Math.max(1, d.readers)) * 100)}%` }} /></div>
                    <span className="w-6 text-right">{r.n}</span>
                  </div>))}
              </div>)}
          </div>))}</div>

      <h2 className="font-serif text-lg font-bold mt-8">Derniers inscrits</h2>
      <div className={`${box} mt-3 space-y-2`}>{s.recent.length === 0 && <p className="text-sm text-[#A1A1AA]">Personne pour le moment.</p>}
        {s.recent.map((r, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="truncate pr-3">{r.name}</span>
            <span className="text-xs text-[#A1A1AA] whitespace-nowrap">{fmt(r.created_at)}</span>
          </div>))}</div>

      <p className="text-[11px] text-[#A1A1AA] mt-6">Les lecteurs comptés sont les inscrits qui ont ouvert au moins un épisode. Les visiteurs sans compte ne sont pas comptés ici.</p>
    </div>
  );
}
