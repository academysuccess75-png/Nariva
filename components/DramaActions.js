'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { getFavoriteIds, getProgress, setFavorite } from '../lib/library';
export default function DramaActions({ dramaId, slug, episodes }) {
  const { user, loading } = useAuth();
  const [fav, setFav] = useState(false);
  const [last, setLast] = useState(null);
  useEffect(() => {
    if (!user) { setFav(false); setLast(null); return; }
    getFavoriteIds(user.id).then((ids) => setFav(ids.includes(dramaId)));
    getProgress(user.id).then((rows) => {
      const r = rows.find((x) => x.drama_id === dramaId);
      const ep = r && episodes.find((e) => e.id === r.episode_id);
      if (ep) setLast(ep);
    });
  }, [user, dramaId]);
  async function toggle() {
    const next = !fav; setFav(next);
    const { error } = await setFavorite(user.id, dramaId, next);
    if (error) setFav(!next);
  }
  const startN = last ? last.n : episodes[0]?.n || 1;
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <Link href={`/lire/${slug}/${startN}`} className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]">
        {last ? `Continuer (ép. ${last.n})` : 'Commencer la lecture'}
      </Link>
      {!loading && (user ? (
        <button onClick={toggle} className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border ${fav ? 'border-[#EC4899] text-[#EC4899]' : 'border-[#292933] text-[#F5F3F0]'}`}>
          <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />{fav ? 'Dans mes favoris' : 'Ajouter aux favoris'}
        </button>
      ) : (
        <Link href="/connexion" className="text-xs text-[#A855F7] underline">Connectez-vous pour enregistrer vos favoris</Link>
      ))}
    </div>
  );
}
