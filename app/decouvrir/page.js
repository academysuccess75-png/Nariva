'use client';
import { useState } from 'react';
import { DRAMAS, GENRES } from '../../lib/data';
import DramaCard from '../../components/DramaCard';
export default function Discover() {
  const [q, setQ] = useState(''); const [g, setG] = useState('Tout');
  const list = DRAMAS.filter((d) => (g === 'Tout' || d.genres.includes(g)) && (d.title + d.author).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="max-w-6xl mx-auto px-4 pt-6">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Titre ou auteur" className="w-full px-4 py-3 rounded-xl bg-[#1B1B22] border border-[#292933] text-sm" />
      <div className="flex gap-2 overflow-x-auto no-scrollbar py-4">{GENRES.map((x) => <button key={x} onClick={() => setG(x)} className={`px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap border ${g === x ? 'border-[#A855F7] bg-[#7C3AED]/20' : 'border-[#292933] text-[#A1A1AA]'}`}>{x}</button>)}</div>
      {list.length ? <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">{list.map((d) => <DramaCard key={d.slug} drama={d} />)}</div> : <p className="text-[#A1A1AA] py-10 text-center">Aucune histoire ne correspond. Essayez un autre genre.</p>}
    </div>
  );
}
