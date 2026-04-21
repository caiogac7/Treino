import React from 'react';
import { Target, Plus, ChevronRight, Trash2 } from 'lucide-react';

const JourneyList = ({ 
  journeys, 
  setCurrentView, 
  setSelectedJourney, 
  calculateDaysSober, 
  now, 
  handleDeleteJourney, 
  setInputDate, 
  getTodayString, 
  setShowAddJourneyModal 
}) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <button onClick={() => { setInputDate(getTodayString()); setShowAddJourneyModal(true); }} className="w-full relative overflow-hidden group glass-pane rounded-[2rem] p-6 border-dashed border-2 border-emerald-500/30 hover:border-emerald-500 hover:bg-emerald-500/5 transition-all shadow-[0_0_15px_rgba(16,185,129,0.05)] active:scale-95 text-center flex flex-col items-center justify-center">
        <div className="bg-emerald-500/20 p-4 rounded-full text-emerald-400 mb-3 group-hover:scale-110 transition-transform"><Plus size={32} /></div>
        <h3 className="font-black text-white text-xl">Criar Nova Meta</h3>
        <p className="text-sm text-slate-400 font-medium mt-1">Ex: Sem Álcool, Sem Doces, Foco 100%</p>
      </button>

      {journeys.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-2"><Target size={14} className="inline mr-1 text-emerald-500" /> Metas Ativas</h2>
          {journeys.map((journey) => {
            const days = calculateDaysSober(journey.startDate, now);
            return (
              <div key={journey.id} className="relative group">
                <button onClick={() => { setSelectedJourney(journey); setCurrentView('journey_detail'); }} className="w-full glass-pane p-5 rounded-[2rem] flex items-center justify-between transition-all duration-300 active:scale-[0.98] border border-white/5 hover:border-emerald-500/40 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)] group">
                  <div className="flex items-center gap-5 text-left">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-teal-500/20 flex flex-col items-center justify-center border border-emerald-500/20 group-hover:scale-110 transition-transform shadow-inner">
                       <span className="text-emerald-400 text-2xl font-black leading-none drop-shadow-md">{days}</span>
                       <span className="text-[9px] uppercase font-bold text-emerald-400/70 tracking-widest">Dias</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white mb-1 tracking-wide">{journey.name}</h3>
                      <p className="text-xs font-bold text-slate-400">Iniciado em {new Date(journey.startDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </button>
                <button onClick={(e) => handleDeleteJourney(journey.id, e)} className="absolute top-1/2 right-4 -translate-y-1/2 p-3.5 text-slate-500 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 bg-slate-950/80 backdrop-blur-md rounded-2xl hover:scale-110 active:scale-95 shadow-xl border border-white/5"><Trash2 size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JourneyList;
