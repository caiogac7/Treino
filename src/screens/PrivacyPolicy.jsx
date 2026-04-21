import React, { useState } from 'react';
import { ShieldCheck, CheckSquare, ArrowRight, CornerUpLeft } from 'lucide-react';

const PrivacyPolicy = ({ isReviewing, onBack, apiPost, setCurrentView, setUser, user, setUserProfile }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAccept = async () => {
    setLoading(true);
    setError('');
    try {
      if (apiPost) {
        await apiPost('/accept-terms', {});
        localStorage.setItem('@treino-dieta-terms-accepted', 'true');
        
        if (setUser && user) {
          setUser({ ...user, has_accepted_terms: true });
        }
        if (setUserProfile) {
          setUserProfile(prev => ({ ...prev, has_accepted_terms: true }));
        }
        
        setCurrentView('dashboard');
      }
    } catch (err) {
      setError('Ocorreu um erro ao aceitar os termos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-950 font-sans">
      {/* HEADER */}
      <div className="flex items-center gap-4 px-6 pt-10 pb-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-md shrink-0">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-400/20 flex items-center justify-center border border-emerald-500/30">
          <ShieldCheck size={28} className="text-emerald-400" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-white capitalize tracking-tight">Privacidade</h2>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-0.5">Termos e LGPD</p>
        </div>
      </div>

      {/* ÁREA ROLÁVEL TEXTO */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-6 pb-32">
        {error && (
          <div className="mb-4 bg-red-500/20 text-red-300 p-4 rounded-xl border border-red-500/50 text-sm font-medium">
            {error}
          </div>
        )}
        <div className="prose prose-invert prose-slate max-w-none text-slate-300 leading-relaxed font-medium">
          <h3 className="text-white text-xl font-black mb-4">Termos de Uso e Política de Privacidade <span className="block text-emerald-400 text-sm mt-1 mb-6">(Adequação à LGPD)</span></h3>
          
          <p className="mb-6">
            Bem-vindo(a) ao nosso aplicativo. Este documento rege o uso da nossa plataforma de acompanhamento de treinos, nutrição e evolução física, bem como estabelece o nosso compromisso com a sua privacidade e a segurança dos seus dados, em estrita conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018). Ao criar uma conta e utilizar nossos serviços, você declara ter lido, compreendido e aceitado integralmente as condições aqui estabelecidas.
          </p>

          <h4 className="text-white text-base font-black mb-3 border-l-4 border-emerald-500 pl-3">1. Coleta e Tratamento de Dados Pessoais Sensíveis</h4>
          <p className="mb-2">Para o funcionamento adequado da plataforma, coletamos e processamos os seguintes dados informados por você:</p>
          <ul className="list-disc pl-5 mb-4 space-y-2 text-slate-400">
            <li><strong className="text-slate-200">Dados Cadastrais:</strong> Nome, e-mail e telefone.</li>
            <li><strong className="text-slate-200">Dados Pessoais Sensíveis (Saúde e Biometria):</strong> Histórico de treinos, peso atual e histórico de evolução, composição e ingestão de macronutrientes (dieta), além de fotografias corporais enviadas por você para o acompanhamento de progresso.</li>
          </ul>
          <p className="mb-6 bg-slate-900/80 p-4 rounded-xl border border-white/5">
            <strong className="text-emerald-400 font-bold uppercase text-xs tracking-wider block mb-1">Consentimento Destacado</strong> 
            Ao aceitar este termo, você consente de forma livre, informada, inequívoca e específica com a coleta e o tratamento destes dados sensíveis exclusivamente para as finalidades descritas na Seção 2.
          </p>

          <h4 className="text-white text-base font-black mb-3 border-l-4 border-emerald-500 pl-3">2. Finalidade do Tratamento dos Dados</h4>
          <p className="mb-2">Os seus dados serão utilizados estritamente para:</p>
          <ul className="list-disc pl-5 mb-6 space-y-2 text-slate-400">
            <li>Fornecer as funcionalidades do aplicativo, como diário de treinos e acompanhamento nutricional.</li>
            <li>Calcular métricas de desempenho, balanço calórico diário e sequências de metas.</li>
            <li>Armazenar e exibir seu histórico de evolução fotográfica de forma privada.</li>
            <li>Processar imagens de refeições ou PDFs de dietas através de Inteligência Artificial para extração e cálculo de dados nutricionais.</li>
          </ul>

          <h4 className="text-white text-base font-black mb-3 border-l-4 border-emerald-500 pl-3">3. Uso de Inteligência Artificial e Compartilhamento</h4>
          <p className="mb-6">
            O aplicativo utiliza serviços de Inteligência Artificial de terceiros para a funcionalidade de "Diário de I.A." e extração de planilhas de dieta. As imagens e textos processados têm o único propósito de retornar a análise nutricional, não sendo utilizados para treinar modelos públicos que possam identificá-lo(a). Em nenhuma hipótese seus dados pessoais ou sensíveis serão vendidos, alugados ou repassados a terceiros.
          </p>

          <h4 className="text-white text-base font-black mb-3 border-l-4 border-emerald-500 pl-3">4. Seus Direitos como Titular dos Dados</h4>
          <p className="mb-8 border-b border-white/10 pb-8">
            Garantimos a você o direito de correção e exclusão. Através da função "Resetar Dados" ou encerramento da conta, você pode solicitar a exclusão definitiva e irreversível de todo o seu histórico de treinos, dietas e fotografias de evolução dos nossos servidores.
          </p>
        </div>
      </div>

      {/* FOOTER & BOTÃO AÇÃO */}
      <div className="fixed bottom-0 left-0 w-full p-4 sm:p-6 bg-slate-950/90 backdrop-blur-md border-t border-white/5 pb-8 sm:pb-6 z-50">
        {isReviewing ? (
          <button 
            disabled={loading}
            onClick={handleAccept}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50 text-sm uppercase tracking-widest"
          >
            {loading ? 'Aguarde...' : <><CheckSquare size={20} /> Aceitar e Continuar</>}
          </button>
        ) : (
          <button 
            onClick={onBack}
            className="w-full bg-slate-800 hover:bg-slate-700 text-white font-black py-4 rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-3 shadow-lg border border-white/5 text-sm uppercase tracking-widest"
          >
            <CornerUpLeft size={20} /> Li e Compreendi
          </button>
        )}
      </div>
    </div>
  );
};

export default PrivacyPolicy;
