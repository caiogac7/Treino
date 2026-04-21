import React from 'react';
import { Activity, ArrowLeft, RefreshCw, PieChart, Flame, Calendar } from 'lucide-react';

const Dashboard = ({ 
  patientMode, 
  setPatientMode, 
  setCurrentView, 
  fetchData, 
  todaysMacros, 
  targets, 
  caloriesBurned, 
  stats, 
  uniqueDaysThisMonth 
}) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        {patientMode && (
          <button onClick={()=>{setPatientMode(null); setCurrentView('nutritionist_dashboard');}} className="w-full mb-8 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-xl py-3 font-black text-sm uppercase flex items-center justify-center gap-2 shadow-inner">
            <ArrowLeft size={16}/> Sair do Painel do Aluno
          </button>
        )}
        <div className="flex justify-between items-center mb-3 px-2">
            <div className="flex items-center gap-2 text-indigo-400">
                <PieChart size={18} /><h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Resumo de Hoje</h2>
            </div>
            <button onClick={() => { fetchData(); }} className="text-slate-500 hover:text-indigo-400 transition-colors active:rotate-180 duration-500">
                <RefreshCw size={16} />
            </button>
        </div>
        <div className="glass-pane rounded-[2rem] p-7 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-end mb-6 relative z-10">
            <div>
              <p className="text-slate-400 text-sm font-semibold mb-1">Calorias Ingeridas</p>
              <div className="flex items-baseline gap-2">
                  <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-orange-400">{todaysMacros.calories}</p>
                  <span className="text-sm font-bold text-slate-500">/ {targets.calories} kcal</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-5 pt-5 border-t border-white/5 relative z-10">
            <div>
              <div className="flex justify-between text-xs font-bold mb-2"><span className="text-blue-400">Prot.</span><span className="text-slate-300">{todaysMacros.protein}g</span></div>
              <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden shadow-inner"><div className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full" style={{ width: `${Math.min(100, (todaysMacros.protein/targets.protein)*100)}%` }}></div></div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-2"><span className="text-amber-400">Carb.</span><span className="text-slate-300">{todaysMacros.carbs}g</span></div>
              <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden shadow-inner"><div className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 rounded-full" style={{ width: `${Math.min(100, (todaysMacros.carbs/targets.carbs)*100)}%` }}></div></div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-2"><span className="text-purple-400">Gord.</span><span className="text-slate-300">{todaysMacros.fat}g</span></div>
              <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden shadow-inner"><div className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-400 rounded-full" style={{ width: `${Math.min(100, (todaysMacros.fat/targets.fat)*100)}%` }}></div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 mb-1 flex items-center gap-1.5"><Activity size={14}/> Balanço Diário (Efeito do Treino)</h2>
        <div className="glass-pane p-6 rounded-[2rem] shadow-xl border border-white/5 relative overflow-hidden group">
          <div className="flex justify-between text-center relative z-10">
            <div><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Ingerido</p><p className="text-2xl font-black text-rose-400">{todaysMacros.calories}</p></div>
            <div className="text-slate-600 font-black mt-4">-</div>
            <div><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Treino</p><p className="text-2xl font-black text-emerald-400">{caloriesBurned}</p></div>
            <div className="text-slate-600 font-black mt-4">=</div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Saldo</p>
              <p className="text-2xl font-black text-white">{todaysMacros.calories - caloriesBurned}</p>
            </div>
          </div>
          <p className="text-[10px] font-medium text-slate-500 text-center mt-6">* Treino: gasto estimado em 15 kcal por série registrada.<br/>🔥 Saldo Controlado: Ótimo para definição/manutenção.</p>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 mb-1">Desempenho</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-pane p-5 rounded-[2rem] border border-indigo-500/20 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <p className="text-xs font-bold text-indigo-400 flex items-center gap-1 mb-2 relative z-10"><Flame size={14}/> Sequência</p>
            <p className="text-3xl font-black text-white relative z-10">{stats.streak}<span className="text-xs font-semibold text-slate-500 ml-1">dias seguidos</span></p>
          </div>
          <div className="glass-pane p-5 rounded-[2rem] border border-emerald-500/20 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
             <p className="text-xs font-bold text-emerald-400 flex items-center gap-1 mb-2 relative z-10"><Calendar size={14}/> Este Mês</p>
             <p className="text-3xl font-black text-white relative z-10">{uniqueDaysThisMonth}<span className="text-xs font-semibold text-slate-500 ml-1">treinos completos</span></p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
