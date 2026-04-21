import React, { useState } from 'react';
import { Lock, User, LogIn, UserPlus } from 'lucide-react';
import logo from './assets/logo.png';

const API_URL = '/api';

export default function LoginScreen({ onLogin, onForgotPassword }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [roleType, setRoleType] = useState('patient');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lgpdConsent, setLgpdConsent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/register' : '/login';
      const body = { username: email.toLowerCase().trim(), password };
      if (isRegister) { body.name = name; body.role = roleType; }

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro de autenticação");

      localStorage.setItem('@treino-dieta-token', data.token);
      if(data.user.role) localStorage.setItem('@treino-dieta-role', data.user.role);
      onLogin({ ...data.user, token: data.token });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-200">
      <div className="flex flex-col items-center justify-center gap-4 mb-10 pb-4 border-b border-white/5 w-full max-w-sm">
        <div className="w-24 h-24 rounded-[2.5rem] bg-slate-900 border border-white/10 p-1 shadow-2xl shadow-emerald-500/10 animate-in zoom-in-50 duration-700 overflow-hidden">
          <img src={logo} alt="Logo" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-4xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 text-transparent bg-clip-text tracking-tighter">Treino & Dieta</h1>
      </div>

      <div className="glass-pane p-8 rounded-3xl w-full max-w-sm border border-white/10 shadow-2xl">
        <h2 className="text-2xl font-bold text-center mb-6 text-white">
          {isRegister ? 'Criar Conta' : 'Acesse seu Diário'}
        </h2>
        
        {error && <div className="bg-red-950/80 border border-red-500/30 text-red-200 p-3 rounded-xl mb-4 text-sm font-medium text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isRegister && (
            <>
              <div className="flex bg-slate-900 border border-white/5 p-1 rounded-2xl mb-2">
                <button type="button" onClick={() => setRoleType('patient')} className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${roleType==='patient' ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'text-slate-400 hover:text-white'}`}>Sou Aluno</button>
                <button type="button" onClick={() => setRoleType('nutritionist')} className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${roleType==='nutritionist' ? 'bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'text-slate-400 hover:text-white'}`}>Sou Profissional</button>
              </div>
              <div className="relative">
                <User size={20} className="absolute left-4 top-4 text-slate-400" />
                <input type="text" placeholder="Nome Completo" value={name} onChange={e=>setName(e.target.value)} required className="w-full bg-slate-900 border border-white/5 rounded-2xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-emerald-400 outline-none text-white font-medium" />
              </div>
            </>
          )}
          <div className="relative">
            <User size={20} className="absolute left-4 top-4 text-slate-400" />
            <input type="email" placeholder="Seu E-mail" value={email} onChange={e=>setEmail(e.target.value)} required className="w-full bg-slate-900 border border-white/5 rounded-2xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-emerald-400 outline-none text-white font-medium" />
          </div>
          <div className="relative">
            <Lock size={20} className="absolute left-4 top-4 text-slate-400" />
            <input type="password" placeholder="Senha" value={password} onChange={e=>setPassword(e.target.value)} required className="w-full bg-slate-900 border border-white/5 rounded-2xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-emerald-400 outline-none text-white font-medium" />
          </div>

          {!isRegister && (
            <div className="flex justify-end pr-1 -mt-2 mb-2">
              <button 
                type="button" 
                onClick={onForgotPassword} 
                className="text-xs font-bold text-slate-400 hover:text-white transition-colors"
              >
                Esqueceu a senha?
              </button>
            </div>
          )}

          {isRegister && (
            <div className="flex items-start gap-3 mt-2 px-1">
              <input 
                type="checkbox" 
                id="lgpd" 
                checked={lgpdConsent} 
                onChange={(e) => setLgpdConsent(e.target.checked)} 
                className="mt-1 w-5 h-5 rounded border-white/10 bg-slate-900 accent-emerald-500 shrink-0"
              />
              <label htmlFor="lgpd" className="text-xs text-slate-400 leading-relaxed font-medium">
                Concordo com a coleta e armazenamento dos meus dados sensíveis (peso, histórico de treinos, dieta e fotos de evolução física) conforme a LGPD.
              </label>
            </div>
          )}

          <button type="submit" disabled={loading || (isRegister && !lgpdConsent)} className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-bold py-4 rounded-2xl transition-transform active:scale-95 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Aguarde...' : isRegister ? <><UserPlus size={20}/> Iniciar Jornada</> : <><LogIn size={20}/> Entrar Agora</>}
          </button>
        </form>

        <p className="mt-8 text-center text-slate-400 text-sm font-medium">
          {isRegister ? 'Já usa o Treino & Dieta?' : 'Ainda não é um atleta?'}
          <button onClick={() => { setIsRegister(!isRegister); setError(''); }} className="ml-2 font-bold bg-gradient-to-r from-emerald-400 to-teal-300 text-transparent bg-clip-text hover:opacity-80">
            {isRegister ? 'Entrar' : 'Crie sua conta livre'}
          </button>
        </p>
      </div>
    </div>
  );
}
