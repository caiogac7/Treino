import React from 'react';
import { Award, History, Plus, Calculator, CheckCircle2, Target, Save } from 'lucide-react';
import MediaViewer from '../components/ui/MediaViewer';

const ExerciseDetail = ({ 
  selectedExercise, 
  exerciseGifs, 
  todaysLogs, 
  handleSaveLog, 
  newLog, 
  setNewLog,
  findGifForExercise
}) => {
  if (!selectedExercise) return null;

  const exerciseLogs = todaysLogs.filter(l => l.exerciseId === selectedExercise.id);
  const gifUrl = exerciseGifs[selectedExercise.name] || findGifForExercise(selectedExercise.name);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <div className="aspect-video w-full">
        <MediaViewer src={gifUrl} alt={selectedExercise.name} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-pane p-5 rounded-[2rem] border border-white/5">
           <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Award size={14}/> Meta</p>
           <p className="text-xl font-black text-white">{selectedExercise.defaultSets}x {selectedExercise.repsString || selectedExercise.defaultReps}</p>
        </div>
        <div className="glass-pane p-5 rounded-[2rem] border border-emerald-500/20">
           <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1 flex items-center gap-1.5"><History size={14}/> Realizado</p>
           <p className="text-xl font-black text-emerald-400">{exerciseLogs.length} Séries</p>
        </div>
      </div>

      <div className="glass-pane p-8 rounded-[3rem] shadow-2xl relative overflow-hidden border border-indigo-500/10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <h3 className="text-white font-black text-xl mb-6 flex items-center gap-2"><Plus className="text-indigo-400" size={24}/> Registrar Série</h3>
        
        <form onSubmit={handleSaveLog} className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
             <div className="space-y-1">
               <label className="text-[10px] font-black text-slate-500 uppercase px-1">Peso (kg)</label>
               <div className="relative">
                 <input 
                  type="number" step="0.1" value={newLog.weight} onChange={(e) => setNewLog({...newLog, weight: e.target.value})}
                  className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-4 text-white font-black focus:border-indigo-500 outline-none transition-all shadow-inner"
                  placeholder="0.0"
                 />
                 <Calculator className="absolute right-3 top-4 text-slate-700" size={16} />
               </div>
             </div>
             <div className="space-y-1">
               <label className="text-[10px] font-black text-slate-500 uppercase px-1">Séries</label>
               <input 
                  type="number" value={newLog.sets} onChange={(e) => setNewLog({...newLog, sets: e.target.value})}
                  className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-4 text-white font-black focus:border-indigo-500 outline-none transition-all shadow-inner"
                  placeholder="1"
               />
             </div>
             <div className="space-y-1">
               <label className="text-[10px] font-black text-slate-500 uppercase px-1">Reps</label>
               <input 
                  type="number" value={newLog.reps} onChange={(e) => setNewLog({...newLog, reps: e.target.value})}
                  className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-4 text-white font-black focus:border-indigo-500 outline-none transition-all shadow-inner"
                  placeholder="10"
               />
             </div>
          </div>
          
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-3 text-lg">
             <Save size={24} /> Guardar Exercício
          </button>
        </form>
      </div>

      {exerciseLogs.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest px-2 flex items-center gap-2"><Target size={14}/> Histórico de Hoje</h3>
          <div className="space-y-3">
             {exerciseLogs.map((log, i) => (
               <div key={log.id} className="glass-pane p-5 rounded-3xl border border-white/5 flex justify-between items-center animate-in slide-in-from-left-4 duration-300" style={{ animationDelay: `${i*100}ms` }}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-emerald-500/20 text-emerald-500 rounded-xl flex items-center justify-center font-black">#{i+1}</div>
                    <div>
                      <p className="text-white font-black text-lg">{log.weight}kg</p>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{log.sets} séries x {log.reps} reps</p>
                    </div>
                  </div>
                  <CheckCircle2 className="text-emerald-500" size={24} />
               </div>
             ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExerciseDetail;
