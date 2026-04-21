import React from 'react';
import { Sparkles, Dumbbell, ArrowLeft, X, Camera, Play, Trash2, Loader2 } from 'lucide-react';

const Routines = ({ 
  routines, 
  deleteRoutine, 
  setCurrentView, 
  setSelectedRoutine, 
  routineInputText, 
  setRoutineInputText, 
  routineInputFiles, 
  setRoutineInputFiles, 
  isImportingDiet, 
  handleImportRoutine, 
  fileInputRef 
}) => {
  return (
    <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-pane rounded-[2rem] p-6 shadow-xl relative overflow-hidden group border border-indigo-500/10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <h3 className="text-white font-black text-xl mb-4 flex items-center gap-2"><Sparkles className="text-indigo-400" size={24}/> Importador Mágico</h3>
        
        <textarea 
          placeholder="Cole seu treino aqui... (ex: 3x10 Supino Reto, 4x12 Leg Press)" 
          className="w-full bg-slate-950/80 border border-white/10 rounded-2xl p-4 text-white text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none min-h-[120px] mb-4"
          value={routineInputText}
          onChange={(e) => setRoutineInputText(e.target.value)}
        />

        {routineInputFiles.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-4 mb-2 scrollbar-hide">
            {routineInputFiles.map((f, i) => (
              <div key={i} className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-white/20">
                <img src={URL.createObjectURL(f)} className="w-full h-full object-cover" />
                <button onClick={() => setRoutineInputFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"><X size={10}/></button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input type="file" accept="image/*" multiple className="hidden" ref={fileInputRef} onChange={(e) => setRoutineInputFiles(Array.from(e.target.files))} />
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 p-4 rounded-xl transition-all active:scale-95 border border-white/5 text-sm font-bold">
             <Camera size={20} className={routineInputFiles.length > 0 ? "text-indigo-400" : ""} />
             Fotos
          </button>
          
          <button 
            onClick={handleImportRoutine} 
            disabled={isImportingDiet || (!routineInputText.trim() && routineInputFiles.length === 0)}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isImportingDiet ? <Loader2 className="animate-spin" size={20} /> : 'Extrair Treino'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {routines.map((routine) => (
          <div 
            key={routine.id} 
            onClick={() => { setSelectedRoutine(routine); setCurrentView('workout_day'); }}
            className="glass-pane p-5 rounded-[2rem] border border-white/5 shadow-lg group active:scale-[0.98] transition-all relative overflow-hidden"
          >
             <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-indigo-500/10 transition-colors"></div>
             <div className="flex justify-between items-start relative z-10">
               <div className="flex-1">
                 <div className="flex items-center gap-2 mb-1">
                    <Dumbbell size={16} className="text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{routine.focus || 'Geral'}</span>
                 </div>
                 <h4 className="text-white font-black text-xl mb-1">{routine.name}</h4>
                 <p className="text-slate-500 text-xs font-bold uppercase tracking-tighter">{(routine.exercises || []).length} Exercícios</p>
               </div>
               <div className="flex flex-col items-end gap-2">
                 <button onClick={(e) => deleteRoutine(routine.id, e)} className="p-2.5 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                    <Trash2 size={16} />
                 </button>
                 <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                    <Play size={18} fill="currentColor" />
                 </div>
               </div>
             </div>
          </div>
        ))}
        {routines.length === 0 && (
          <div className="text-center py-20 bg-white/5 rounded-[2rem] border border-dashed border-white/10">
            <Dumbbell size={40} className="mx-auto text-slate-700 mb-4 opacity-20" />
            <p className="text-slate-500 font-bold">Nenhum treino salvo.<br/><span className="text-xs font-medium opacity-50">Use o importador acima para começar!</span></p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Routines;
