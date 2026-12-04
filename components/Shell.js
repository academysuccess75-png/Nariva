'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Compass, BookOpen } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { supabase } from '../lib/supabase';
const NAV = [
  { href: '/', label: 'Accueil', Icon: Home },
  { href: '/decouvrir', label: 'Découvrir', Icon: Compass },
  { href: '/bibliotheque', label: 'Bibliothèque', Icon: BookOpen },
];
export default function Shell({ children }) {
  const path = usePathname();
  const { user, loading, signOut } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (!user) { setIsAdmin(false); return; }
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
      .then(({ data }) => setIsAdmin(data?.role === 'admin'));
  }, [user]);
  if (path.startsWith('/lire')) return children;
  const name = user?.user_metadata?.name || user?.email?.split('@')[0];
  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 h-14 bg-[#0D0D12]/85 backdrop-blur border-b border-[#292933] flex items-center justify-between px-4">
        <Link href="/" className="font-serif font-extrabold tracking-[0.14em]">NARIVA</Link>
        <nav className="hidden md:flex gap-6 text-sm">{NAV.map((n) => <Link key={n.href} href={n.href} className={path === n.href ? '' : 'text-[#A1A1AA]'}>{n.label}</Link>)}</nav>
        <div className="text-xs flex items-center gap-3">
          {loading ? null : user ? (
            <>
              {isAdmin && <Link href="/studio" className="px-2.5 py-1.5 rounded-lg border border-[#A855F7]/50 text-[#A855F7] font-semibold">Studio</Link>}
              <span className="text-[#A1A1AA] max-w-[70px] truncate">{name}</span>
              <button onClick={signOut} className="px-3 py-1.5 rounded-lg border border-[#292933]">Déconnexion</button>
            </>
          ) : (
            <Link href="/connexion" className="px-3.5 py-1.5 rounded-lg font-semibold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899]">Connexion</Link>
          )}
        </div>
      </header>
      <main className="pt-14 pb-20">{children}</main>
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#0D0D12]/95 border-t border-[#292933] flex justify-around py-2">
        {NAV.map(({ href, label, Icon }) => <Link key={href} href={href} className={`flex flex-col items-center text-[10px] ${path === href ? 'text-[#EC4899]' : 'text-[#A1A1AA]'}`}><Icon className="w-5 h-5" />{label}</Link>)}
      </nav>
    </>
  );
}
