'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../components/AuthProvider';

const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const THEMES = { Violet: ['#1E1035', '#7C3AED', '#EC4899'], Rose: ['#27091D', '#DB2777', '#7C3AED'], Ambre: ['#241109', '#EA580C', '#EC4899'], Indigo: ['#0F172A', '#4F46E5', '#A855F7'], Émeraude: ['#06201B', '#059669', '#8B5CF6'] };
const input = 'w-full px-4 py-3 rounded-xl bg-[#1B1B22] border border-[#292933] text-sm';
const btn = 'px-5 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]';

export default function Studio() {
  const { user, loading } = useAuth();
  const [role, setRole] = useState(null);
  const [dramas, setDramas] = useState([]);
  const [msg, setMsg] = useState('');
  const [f, setF] = useState({ title: '', tagline: '', synopsis: '', author: '', genres: '', theme: 'Violet' });
  const [ep, setEp] = useState({ dramaId: '', title: '', readTime: '6 min', content: '', publish: false });

  async function load() {
    const { data } = await supabase.from('dramas').select('id,slug,title,is_published,episodes(id,number,title,is_published)').order('created_at', { ascending: false });
    setDramas(data || []);
  }
  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle().then(({ data }) => {
      setRole(data?.role || 'reader');
      if (data?.role === 'admin') load();
    });
  }, [user]);

  async function createDrama(e) {
    e.preventDefault(); setMsg('');
    const { error } = await supabase.from('dramas').insert({
      slug: slugify(f.title), title: f.title.trim(), tagline: f.tagline.trim(), synopsis: f.synopsis.trim(),
      author_name: f.author.trim(), genres: f.genres.split(',').map((x) => x.trim()).filter(Boolean),
      theme: THEMES[f.theme], status: 'En cours', is_published: false,
    });
    if (error) return setMsg(error.message);
    setF({ ...f, title: '', tagline: '', synopsis: '' });
    setMsg('Histoire créée en brouillon. Ajoutez un épisode, puis publiez-la.');
    load();
  }
  async function setPub(table, id, on) {
    const { error } = await supabase.from(table).update({ is_published: on }).eq('id', id);
    if (error) setMsg(error.message); else load();
  }
  async function addEpisode(e) {
    e.preventDefault(); setMsg('');
    const d = dramas.find((x) => x.id === ep.dramaId);
    if (!d) return setMsg('Choisissez une histoire.');
    const number = Math.max(0, ...d.episodes.map((x) => x.number)) + 1;
    const { error } = await supabase.from('episodes').insert({
      drama_id: d.id, number, title: ep.title.trim(), read_time: ep.readTime,
      content: ep.content.split('\n').map((x) => x.trim()).filter(Boolean), is_published: ep.publish,
    });
    if (error) return setMsg(error.message);
    setEp({ ...ep, title: '', content: '' });
    setMsg(`Épisode ${number} ajouté${ep.publish ? ' et publié' : ' en brouillon'}.`);
    load();
  }

  if (loading || (user && role === null)) return <p className="p-8 text-center text-[#A1A1AA]">Chargement…</p>;
  if (!user) return <p className="p-8 text-center">Connectez-vous d’abord. <Link href="/connexion" className="underline text-[#A855F7]">Connexion</Link></p>;
  if (role !== 'admin') return <p className="p-8 text-center text-[#A1A1AA]">Accès réservé à l’équipe NARIVA.</p>;

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6 pb-10">
      <h1 className="font-serif text-2xl font-extrabold">Studio NARIVA</h1>
      {msg && <p className="mt-3 text-sm text-[#EC4899]">{msg}</p>}

      <h2 className="font-serif text-lg font-bold mt-8 mb-3">Mes histoires</h2>
      <div className="space-y-3">{dramas.map((d) => (
        <div key={d.id} className="p-4 rounded-2xl bg-[#1B1B22] border border-[#292933]">
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold text-sm">{d.title}</p>
            <button onClick={() => setPub('dramas', d.id, !d.is_published)} className={`text-xs px-3 py-1.5 rounded-lg border whitespace-nowrap ${d.is_published ? 'border-emerald-500/50 text-emerald-300' : 'border-[#292933] text-[#A1A1AA]'}`}>{d.is_published ? 'Publié' : 'Brouillon'}</button>
          </div>
          <div className="mt-3 space-y-2">{[...d.episodes].sort((a, b) => a.number - b.number).map((x) => (
            <div key={x.id} className="flex items-center justify-between text-xs text-[#A1A1AA]">
              <span>Ép. {x.number} — {x.title}</span>
              <button onClick={() => setPub('episodes', x.id, !x.is_published)} className={x.is_published ? 'text-emerald-300' : ''}>{x.is_published ? 'Publié' : 'Brouillon'}</button>
            </div>))}</div>
        </div>))}</div>

      <h2 className="font-serif text-lg font-bold mt-10 mb-3">Nouvelle histoire</h2>
      <form onSubmit={createDrama} className="space-y-3">
        <input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Titre" className={input} />
        <input value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} placeholder="Accroche" className={input} />
        <input required value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} placeholder="Auteur" className={input} />
        <input value={f.genres} onChange={(e) => setF({ ...f, genres: e.target.value })} placeholder="Genres séparés par des virgules (Romance, Drame)" className={input} />
        <select value={f.theme} onChange={(e) => setF({ ...f, theme: e.target.value })} className={input}>{Object.keys(THEMES).map((k) => <option key={k}>{k}</option>)}</select>
        <textarea required rows={4} value={f.synopsis} onChange={(e) => setF({ ...f, synopsis: e.target.value })} placeholder="Synopsis" className={input} />
        <button className={btn}>Créer en brouillon</button>
      </form>

      <h2 className="font-serif text-lg font-bold mt-10 mb-3">Nouvel épisode</h2>
      <form onSubmit={addEpisode} className="space-y-3">
        <select required value={ep.dramaId} onChange={(e) => setEp({ ...ep, dramaId: e.target.value })} className={input}>
          <option value="">Choisir l’histoire</option>{dramas.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
        <input required value={ep.title} onChange={(e) => setEp({ ...ep, title: e.target.value })} placeholder="Titre de l’épisode" className={input} />
        <input value={ep.readTime} onChange={(e) => setEp({ ...ep, readTime: e.target.value })} placeholder="Durée (6 min)" className={input} />
        <textarea required rows={10} value={ep.content} onChange={(e) => setEp({ ...ep, content: e.target.value })} placeholder="Texte de l’épisode. Un paragraphe par ligne (touche Entrée)." className={`${input} font-serif`} />
        <label className="flex items-center gap-2 text-sm text-[#A1A1AA]"><input type="checkbox" checked={ep.publish} onChange={(e) => setEp({ ...ep, publish: e.target.checked })} /> Publier tout de suite</label>
        <button className={btn}>Ajouter l’épisode</button>
      </form>
    </div>
  );
}
