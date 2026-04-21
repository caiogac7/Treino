import React from 'react';
import { Activity, ChevronRight } from 'lucide-react';

const WorkoutDay = ({ 
  selectedRoutine, 
  setCurrentView, 
  setSelectedExercise, 
  todaysLogs, 
  findGifForExercise,
  exerciseGifs
}) => {
  if (!selectedRoutine) return null;

  return (
    <div className="space-y-4 pb-20 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="px-2">
        <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
          <Activity size={14}/> Lista de Exercícios
        </h3>
        
        <div className="space-y-3">
          {(selectedRoutine.exercises || []).map((ex, idx) => {
            const exerciseLogs = todaysLogs.filter(l => l.exerciseId === ex.id);
            const isDone = exerciseLogs.length > 0;
            const gifUrl = exerciseGifs[ex.name] || findGifForExercise(ex.name);

            return (
              <div 
                key={idx} 
                onClick={() => { setSelectedExercise(ex); setCurrentView('exercise_detail'); }}
                className={`glass-pane p-4 rounded-3xl border ${isDone ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5'} flex items-center gap-4 active:scale-[0.98] transition-all group`}
              >
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-900 shrink-0 border border-white/5 relative">
                  <img src={gifUrl} className="w-full h-full object-cover" />
                  {isDone && <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center backdrop-blur-[2px]">
                    <div className="bg-emerald-500 text-white rounded-full p-1 shadow-lg shadow-emerald-500/50"><ChevronRight size={12} className="rotate-90"/></div>
                  </div>}
                </div>
                
                <div className="flex-1 overflow-hidden">
                  <h4 className={`font-bold truncate ${isDone ? 'text-emerald-400' : 'text-white'}`}>{ex.name}</h4>
                  <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">{ex.defaultSets}x {ex.repsString || ex.defaultReps}</p>
                </div>

                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isDone ? 'bg-emerald-500 text-white' : 'bg-white/5 text-slate-500 group-hover:bg-white/10 group-hover:text-white'}`}>
                  <ChevronRight size={20} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WorkoutDay;
