import React, { useState, useEffect } from 'react';
import { Lock, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

const ResetPassword = ({ apiPost, setCurrentView }) => {
  const [token, setToken] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const resetToken = urlParams.get('reset_token');
    if (resetToken) {
      setToken(resetToken);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 5) {
      setError('A senha deve ter mais de 5 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    try {
      if (apiPost) {
        await apiPost('/reset-password', { token, newPassword });
      }
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Falha ao redefinir a senha. O link pode ter expirado.');
    } finally {
      setLoading(false);
    }
  };

  const goToLogin = () => {
    window.history.replaceState({}, document.title, "/");
    setCurrentView('dashboard'); // Assuming dashboard checks user state and drops back to login
    window.location.reload(); // Hard reload is safer to clear out states and force login screen
  };

  return (
    <div className="min-h-[100dvh] bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-100 font-sans animate-in fade-in zoom-in-95 duration-500">
      <div className="glass-pane p-8 rounded-[2.5rem] w-full max-w-sm border border-white/10 shadow-2xl relative overflow-hidden group">
        
        {!token ? (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-4 border-rose-500/30 flex items-center justify-center bg-rose-500/10 shadow-[0_0_30px_rgba(244,63,94,0.2)]">
              <AlertTriangle className="text-rose-400" size={32} />
            </div>
            <h2 className="text-xl font-black text-white">Link Inválido</h2>
            <p className="text-slate-400 text-sm font-medium leading-relaxed mb-6">
              O link de redefinição de senha está ausente, é inválido ou já expirou. 
            </p>
            <button 
              onClick={goToLogin}
              className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all active:scale-95 text-sm uppercase tracking-widest"
            >
              Voltar ao Login
            </button>
          </div>
        ) : success ? (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="w-16 h-16 rounded-full border-4 border-emerald-500/30 flex items-center justify-center bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
              <CheckCircle2 className="text-emerald-400" size={32} />
            </div>
            <h2 className="text-xl font-black text-white">Senha Atualizada!</h2>
            <p className="text-slate-400 text-sm font-medium leading-relaxed mb-6">
              Sua senha foi redefinida com sucesso. Você já pode acessar sua conta.
            </p>
            <button 
              onClick={goToLogin}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95 text-sm uppercase tracking-widest"
            >
              Ir para o Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6 relative z-10">
            <div className="text-center mb-2">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 mx-auto mb-4">
                <Lock className="text-indigo-400" size={24} />
              </div>
              <h2 className="text-2xl font-black text-white">Nova Senha</h2>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Defina sua credencial</p>
            </div>

            {error && (
              <div className="bg-rose-500/20 text-rose-300 p-4 rounded-xl border border-rose-500/50 text-xs font-medium text-center">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Senha (Mín. 6 chars)</label>
                <input 
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-5 py-4 bg-slate-900/80 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-indigo-500 transition-all font-medium shadow-inner"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirmar Senha</label>
                <input 
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-5 py-4 bg-slate-900/80 border border-white/10 rounded-2xl text-white focus:outline-none focus:border-indigo-500 transition-all font-medium shadow-inner"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading || newPassword.length <= 5 || newPassword !== confirmPassword}
              className="w-full mt-2 bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 text-sm uppercase tracking-widest"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Salvar Nova Senha'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
