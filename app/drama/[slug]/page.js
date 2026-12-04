import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDramaBySlug } from '../../../lib/dramas';
import { pad } from '../../../lib/data';
import DramaCover from '../../../components/DramaCover';
import DramaActions from '../../../components/DramaActions';
export const revalidate = 60;
export async function generateMetadata({ params }) { const d = await getDramaBySlug(params.slug); return { title: d ? `${d.title} — NARIVA` : 'NARIVA', description: d?.synopsis }; }
export default async function DramaPage({ params }) {
  const d = await getDramaBySlug(params.slug); if (!d) notFound();
  return (
    <div className="max-w-3xl mx-auto px-4 pt-6">
      <DramaCover drama={d} className="w-44 aspect-[2/3] rounded-2xl mx-auto" />
      <h1 className="font-serif text-2xl sm:text-4xl font-extrabold mt-6">{d.title}</h1>
      <p className="text-sm text-[#A855F7] mt-2">Par {d.author} · {d.genres.join(', ')} · {d.status}</p>
      <p className="mt-4 text-[#F5F3F0]/90 leading-relaxed">{d.synopsis}</p>
      <DramaActions dramaId={d.id} slug={d.slug} episodes={d.episodes.map((e) => ({ id: e.id, n: e.n }))} />
      <div className="mt-8 space-y-3">{d.episodes.map((e) => (
        <Link key={e.n} href={`/lire/${d.slug}/${e.n}`} className="flex items-center justify-between p-4 rounded-2xl bg-[#1B1B22] border border-[#292933] hover:border-[#A855F7]/60">
          <span className="font-semibold text-sm">Épisode {pad(e.n)} — {e.title}</span><span className="text-xs text-[#A1A1AA]">{e.readTime}</span>
        </Link>))}</div>
    </div>
  );
}
