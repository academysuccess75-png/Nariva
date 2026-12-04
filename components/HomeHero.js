'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';
export default function HomeHero({ hero }) {
  const { user, loading } = useAuth();
  const visitor = !loading && !user;
  const btn = 'inline-block px-7 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]';
  return (
    <section className="py-10">
      {visitor && (
        <div className="mb-8 p-5 rounded-2xl border border-[#A855F7]/40 bg-gradient-to-br from-[#1B1B22] to-[#26143B]">
          <p className="text-xs font-bold tracking-[0.2em] text-[#EC4899] uppercase">Bienvenue sur NARIVA</p>
          <h2 className="font-serif text-2xl font-extrabold mt-2 leading-tight">Des histoires qui vous tiennent éveillé toute la nuit.</h2>
          <p className="text-sm text-[#A1A1AA] mt-2">Lisez le premier épisode gratuitement. Créez un compte pour lire la suite et retrouver vos favoris sur tous vos appareils.</p>
          <Link href="/connexion?mode=signup" className={`${btn} mt-4 text-sm`}>Créer mon compte gratuit</Link>
        </div>
      )}
      <p className="text-xs uppercase tracking-[0.2em] text-[#A855F7] font-semibold">À la une</p>
      <h1 className="font-serif text-3xl sm:text-5xl font-extrabold leading-tight mt-2">{hero.title}</h1>
      <p className="mt-4 text-[#A1A1AA] max-w-xl">{hero.synopsis}</p>
      <Link href={`/lire/${hero.slug}/1`} className={`${btn} mt-6`}>{visitor ? 'Lire l’épisode 1 gratuitement' : 'Lire l’épisode 1'}</Link>
    </section>
  );
}
