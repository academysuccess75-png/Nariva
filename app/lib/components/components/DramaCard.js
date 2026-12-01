import Link from 'next/link';
import DramaCover from './DramaCover';
export default function DramaCard({ drama }) {
  return (
    <Link href={`/drama/${drama.slug}`} className="block rounded-xl overflow-hidden bg-[#1B1B22] border border-[#292933] hover:border-[#A855F7]/60 transition">
      <DramaCover drama={drama} className="aspect-[2/3]" />
      <div className="p-3 text-xs text-[#A1A1AA] flex justify-between">
        <span>{drama.genres[0]}</span><span>{drama.episodes.length} ép.</span>
      </div>
    </Link>
  );
}
