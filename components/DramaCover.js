export default function DramaCover({ drama, className = '' }) {
  const [a, b, c] = drama.theme;
  if (drama.cover) {
    return (
      <div className={`relative overflow-hidden bg-[#1B1B22] ${className}`}>
        <img src={drama.cover} alt={drama.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      </div>
    );
  }
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: `radial-gradient(circle at 75% 22%, ${b}88, transparent 55%), radial-gradient(circle at 20% 80%, ${c}55, transparent 60%), linear-gradient(160deg, ${a}, #0D0D12)` }}>
      <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D12] via-[#0D0D12]/30 to-transparent" />
      <div className="absolute bottom-3 left-3 right-3">
        <p className="text-[10px] text-[#A855F7] font-semibold truncate">{drama.tagline}</p>
        <h4 className="font-serif font-bold text-sm leading-tight line-clamp-2">{drama.title}</h4>
      </div>
    </div>
  );
}
