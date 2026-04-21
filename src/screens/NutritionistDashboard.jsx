import React from 'react';
import { Target, ChevronRight } from 'lucide-react';

const NutritionistDashboard = ({ 
  setCurrentView, 
  patients, 
  setPatientMode, 
  fetchData 
}) => {
  return (
    <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-pane rounded-[2rem] p-8 text-center shadow-xl relative group border border-emerald-500/20">
        <Target className="mx-auto text-emerald-400 mb-4" size={40} />
        <h3 className="text-white font-black text-xl mb-2">Adicionar Aluno</h3>
        <p className="text-slate-400 text-sm mb-6 max-w-[200px] mx-auto leading-relaxed">Vincule um paciente pelo email dele.</p>
        <button onClick={() => setCurrentView('add_patient')} className="w-full bg-emerald-500 text-emerald-950 font-black py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.02]">Vincular Aluno</button>
      </div>

      <div className="space-y-4 pt-4">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-2">Meus Pacientes</h2>
        {patients.map(p => (
           <button key={p.id} onClick={async () => { setPatientMode(p); setCurrentView('dashboard'); setTimeout(()=>fetchData(), 100); }} className="w-full glass-pane p-5 rounded-[2rem] flex items-center justify-between border border-white/5 hover:border-emerald-500/50">
             <div className="text-left">
               <h3 className="text-xl font-black text-white">{p.name}</h3>
               <p className="text-xs text-slate-400 mt-1">{p.id}</p>
             </div>
             <ChevronRight className="text-emerald-400" />
           </button>
        ))}
      </div>
    </div>
  );
};

export default NutritionistDashboard;
