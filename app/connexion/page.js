'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
export default function Connexion() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('mode') === 'signup') setMode('signup');
  }, []);
  function goNext() {
    const next = new URLSearchParams(window.location.search).get('next');
    router.push(next && next.startsWith('/') ? next : '/');
  }
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMsg('');
    const res = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { name } } });
    setBusy(false);
    if (res.error) { setMsg(res.error.message); return; }
    if (mode === 'signup' && !res.data.session) { setMsg('Compte créé. Vérifiez votre email pour confirmer.'); return; }
    goNext();
  }
  const input = 'w-full px-4 py-3 rounded-xl bg-[#1B1B22] border border-[#292933] text-sm';
  return (
    <div className="max-w-sm mx-auto px-4 pt-10">
      <h1 className="font-serif text-2xl font-extrabold text-center">{mode === 'login' ? 'Reprenez votre histoire' : 'Rejoignez NARIVA'}</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === 'signup' && <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom ou pseudo" className={input} />}
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Adresse email" className={input} />
        <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mot de passe (6 caractères min.)" className={input} />
        {msg && <p className="text-sm text-[#EC4899]">{msg}</p>}
        <button disabled={busy} className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#7C3AED] to-[#EC4899] disabled:opacity-60">
          {busy ? 'Patientez…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-[#A1A1AA]">
        {mode === 'login' ? 'Pas encore de compte ?' : 'Déjà membre ?'}{' '}
        <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMsg(''); }} className="text-[#A855F7] font-semibold">
          {mode === 'login' ? 'S’inscrire' : 'Se connecter'}
        </button>
      </p>
    </div>
  );
}
