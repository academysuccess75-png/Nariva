import Link from 'next/link';
import { DRAMAS } from '../lib/data';
import DramaCard from '../components/DramaCard';
export default function Home() {
  const hero = DRAMAS[0];
  return (
    <div className="max-w-6xl mx-auto px-4">
      <section className="py-12">
        <h1 className="font-serif text-3xl sm:text-5xl font-extrabold leading-tight">{hero.title}</h1>
        <p className="mt-4 text-[#A1A1AA] max-w-xl">{hero.synopsis}</p>
        <Link href={`/lire/${hero.slug}/1`} className="inline-block mt-6 px-7 py-3.5 rounded-xl font-semibold bg-gradient-to-r from-[#7C3AED] to-[#EC4899]">Lire l’épisode 1</Link>
      </section>
      <h2 className="font-serif text-xl font-bold mb-4">Les histoires du moment</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">{DRAMAS.map((d) => <DramaCard key={d.slug} drama={d} />)}</div>
    </div>
  );
}
