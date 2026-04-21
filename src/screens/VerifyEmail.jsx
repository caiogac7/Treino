import React, { useEffect, useState, useRef } from 'react';
import { Loader2, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

const VerifyEmail = ({ apiPost, setCurrentView }) => {
  const [status, setStatus] = useState('loading'); // 'loading', 'success', 'error'
  const [message, setMessage] = useState('');
  const hasFetched = useRef(false);

  useEffect(() => {
    const verifyToken = async () => {
      if (hasFetched.current) return;
      hasFetched.current = true;
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        
        if (!token) {
          setStatus('error');
          setMessage('Nenhum token de verificação encontrado na URL.');
          return;
        }

        // Chama a rota do backend (que será criada no backend futuramente)
        await apiPost('/verify-email', { token });
        
        setStatus('success');
      } catch (err) {
        setStatus('error');
        setMessage(err.message || 'O link de verificação é inválido ou expirou.');
      }
    };

    verifyToken();
  }, [apiPost]);

  const handleGoToDashboard = () => {
    // Remove o parâmetro token da URL para não processar de novo
    window.history.replaceState({}, document.title, "/");
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-200 animate-in fade-in zoom-in duration-500">
      <div className="glass-pane p-8 rounded-[3rem] w-full max-w-sm border border-white/10 shadow-2xl text-center relative overflow-hidden group">
        
        {status === 'loading' && (
          <div className="flex flex-col items-center space-y-4">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <Loader2 className="animate-spin text-indigo-400" size={60} />
            <h2 className="text-2xl font-black text-white">Verificando...</h2>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Aguarde um momento</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center space-y-4 relative z-10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="w-20 h-20 rounded-full border-4 border-emerald-500/30 flex items-center justify-center bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
              <CheckCircle2 className="text-emerald-400" size={40} />
            </div>
            <h2 className="text-2xl font-black text-white">Conta Verificada!</h2>
            <p className="text-sm font-bold text-slate-400 leading-relaxed">
              Obrigado por confirmar seu e-mail. Seu cadastro LGPD está validado.
            </p>
            <button 
              onClick={handleGoToDashboard}
              className="mt-6 w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95 uppercase tracking-widest flex items-center justify-center gap-2"
            >
              Ir para o Dashboard <ArrowRight size={18} />
            </button>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center space-y-4 relative z-10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <div className="w-20 h-20 rounded-full border-4 border-rose-500/30 flex items-center justify-center bg-rose-500/10 shadow-[0_0_30px_rgba(244,63,94,0.2)]">
              <AlertTriangle className="text-rose-400" size={40} />
            </div>
            <h2 className="text-2xl font-black text-white">Falha na Verificação</h2>
            <p className="text-sm font-bold text-slate-400 leading-relaxed">
              {message}
            </p>
            <button 
              onClick={handleGoToDashboard}
              className="mt-6 w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-xl transition-all active:scale-95 uppercase tracking-widest"
            >
              Voltar ao Início
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default VerifyEmail;
