import { getDramas } from '../lib/dramas';
import DramaCard from '../components/DramaCard';
import HomeHero from '../components/HomeHero';
export const revalidate = 60;
export default async function Home() {
  const dramas = await getDramas();
  const hero = dramas[0];
  if (!hero) return <p className="p-8 text-center text-[#A1A1AA]">Aucune histoire publiée pour le moment.</p>;
  return (
    <div className="max-w-6xl mx-auto px-4">
      <HomeHero hero={hero} />
      <h2 className="font-serif text-xl font-bold mb-4">Les histoires du moment</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">{dramas.map((d) => <DramaCard key={d.slug} drama={d} />)}</div>
    </div>
  );
}
