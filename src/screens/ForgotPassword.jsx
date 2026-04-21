import React, { useState } from 'react';
import { ArrowLeft, Mail, Loader2 } from 'lucide-react';

const ForgotPassword = ({ onBack, apiPost }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError('');

    try {
      if (apiPost) {
        await apiPost('/forgot-password', { email: email.toLowerCase().trim() });
      }
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Erro ao solicitar redefinição. Verifique o e-mail informado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-6 animate-in fade-in zoom-in-95 duration-300 font-sans text-slate-100">
      {/* Header Simples */}
      <div className="flex items-center gap-4 mb-10 pt-4">
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-300 hover:bg-white/10 active:scale-95 transition-all"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-black">Recuperar Senha</h2>
      </div>

      <div className="flex-1 flex flex-col max-w-sm w-full mx-auto justify-center pb-20">
        {success ? (
          <div className="glass-pane p-8 rounded-[2rem] border border-white/5 text-center flex flex-col items-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="w-20 h-20 rounded-full bg-indigo-500/10 border-4 border-indigo-500/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
              <Mail className="text-indigo-400" size={36} />
            </div>
            <h3 className="text-xl font-black text-white mb-3">E-mail Enviado!</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              Enviamos um link seguro para <strong>{email}</strong>. Verifique sua caixa de entrada e a pasta de spam para redefinir sua senha.
            </p>
            <button 
              onClick={onBack}
              className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all active:scale-95"
            >
              Voltar ao Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="text-center mb-4">
              <p className="text-slate-400 text-sm leading-relaxed">
                Digite seu e-mail e enviaremos um link seguro para redefinir sua senha de acesso.
              </p>
            </div>
            
            {error && (
              <div className="bg-rose-500/20 text-rose-300 p-4 rounded-2xl border border-rose-500/50 text-xs font-medium text-center">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">E-mail Cadastrado</label>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                className="w-full px-5 py-4 bg-slate-900/80 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-emerald-500 transition-all font-medium placeholder-slate-600 shadow-inner"
              />
            </div>

            <button 
              type="submit"
              disabled={loading || !email}
              className="w-full mt-4 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Enviar Link de Recuperação'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
