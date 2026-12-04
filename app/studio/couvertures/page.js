'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../../components/AuthProvider';

function resize(file, maxW = 800) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Image illisible'))), 'image/jpeg', 0.82);
    };
    img.onerror = () => reject(new Error('Image illisible'));
    img.src = url;
  });
}

export default function Couvertures() {
  const { user, loading } = useAuth();
  const [role, setRole] = useState(null);
  const [dramas, setDramas] = useState([]);
  const [msg, setMsg] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function load() {
    const { data } = await supabase.from('dramas').select('id,title,cover_url').order('created_at', { ascending: false });
    setDramas(data || []);
  }
  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle().then(({ data }) => {
      setRole(data?.role || 'reader');
      if (data?.role === 'admin') load();
    });
  }, [user]);

  async function upload(d, file) {
    if (!file) return;
    setBusyId(d.id); setMsg('');
    try {
      const blob = await resize(file);
      const path = `${d.id}-${Date.now()}.jpg`;
      const up = await supabase.storage.from('covers').upload(path, blob, { contentType: 'image/jpeg' });
      if (up.error) throw up.error;
      const { data } = supabase.storage.from('covers').getPublicUrl(path);
      const upd = await supabase.from('dramas').update({ cover_url: data.publicUrl }).eq('id', d.id);
      if (upd.error) throw upd.error;
      setMsg('Couverture enregistrée.');
      load();
    } catch (err) { setMsg(err.message || 'Échec de l’envoi.'); }
    setBusyId(null);
  }

  if (loading || (user && role === null)) return <p className="p-8 text-center text-[#A1A1AA]">Chargement…</p>;
  if (!user) return <p className="p-8 text-center">Connectez-vous d’abord. <Link href="/connexion" className="underline text-[#A855F7]">Connexion</Link></p>;
  if (role !== 'admin') return <p className="p-8 text-center text-[#A1A1AA]">Accès réservé à l’équipe NARIVA.</p>;

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6 pb-10">
      <Link href="/studio" className="text-xs text-[#A1A1AA]">← Studio</Link>
      <h1 className="font-serif text-2xl font-extrabold mt-2">Couvertures</h1>
      <p className="text-sm text-[#A1A1AA] mt-1">Image verticale (format 2:3, par exemple 800 × 1200). Elle est réduite automatiquement.</p>
      {msg && <p className="mt-3 text-sm text-[#EC4899]">{msg}</p>}
      <div className="mt-6 space-y-3">{dramas.map((d) => (
        <div key={d.id} className="flex items-center gap-4 p-3 rounded-2xl bg-[#1B1B22] border border-[#292933]">
          <div className="w-16 aspect-[2/3] rounded-lg overflow-hidden bg-[#0D0D12] shrink-0">
            {d.cover_url && <img src={d.cover_url} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{d.title}</p>
            <label className="inline-block mt-2 px-4 py-2 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899] cursor-pointer">
              {busyId === d.id ? 'Envoi…' : d.cover_url ? 'Changer la couverture' : 'Ajouter une couverture'}
              <input type="file" accept="image/*" className="hidden" disabled={busyId === d.id} onChange={(e) => upload(d, e.target.files[0])} />
            </label>
          </div>
        </div>))}</div>
    </div>
  );
}
