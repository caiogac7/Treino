import React from 'react';
import { Target, Edit2, RefreshCw, Edit3, Calendar, Trash2 } from 'lucide-react';

const JourneyDetail = ({ 
  selectedJourney, 
  calculateDaysSober, 
  now, 
  setInputDate, 
  setShowEditDateModal, 
  quoteOfTheDay, 
  setShowResetModal, 
  newNote, 
  setNewNote, 
  handleAddNote, 
  currentJourneyNotes, 
  deleteNote 
}) => {
  if (!selectedJourney) return null;
  const daysSober = calculateDaysSober(selectedJourney.startDate, now);
  
  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-500 pb-10">
      <div className="bg-gradient-to-br from-emerald-900/60 via-teal-900/40 to-slate-950 border border-emerald-500/30 rounded-[2rem] p-8 shadow-[0_0_40px_rgba(16,185,129,0.15)] relative overflow-hidden group text-center">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <Target className="absolute -left-6 -bottom-6 text-emerald-500/5 group-hover:text-emerald-500/10 transition-colors duration-1000 rotate-12" size={140} />
        
        <div className="relative z-10">
             <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-widest">
               <h2>Dias de Conquista</h2>
               <button onClick={() => { setInputDate(new Date(selectedJourney.startDate).toISOString().split('T')[0]); setShowEditDateModal(true); }} className="p-1.5 hover:bg-emerald-500/20 rounded-full transition-colors bg-white/5 border border-white/5"><Edit2 size={12} /></button>
             </div>
             
             <div className="flex items-baseline justify-center gap-2 mt-4 mb-5">
                <span className="text-[6rem] leading-none font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-emerald-200 drop-shadow-[0_0_20px_rgba(52,211,153,0.3)]">{daysSober}</span>
                <span className="text-emerald-400/80 font-bold text-xl uppercase">dias</span>
             </div>
             
             <p className="text-slate-300 text-sm font-medium italic mb-2 leading-relaxed max-w-xs mx-auto">"{quoteOfTheDay}"</p>
             
             <div className="pt-6 mt-4 border-t border-emerald-500/20">
                <button onClick={() => setShowResetModal(true)} className="flex items-center justify-center gap-2 w-full py-4 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-sm font-black rounded-2xl border border-red-500/20 active:scale-95 transition-all shadow-inner">
                   <RefreshCw size={18} strokeWidth={3} /> Anotar Recaída / Resetar
                </button>
             </div>
        </div>
      </div>

      <div className="space-y-6 pt-4">
        <div className="glass-pane rounded-[2rem] p-6 shadow-2xl relative">
          <h3 className="font-bold text-slate-300 mb-4 flex items-center gap-2 text-sm uppercase tracking-widest"><Edit3 size={18} className="text-emerald-400" /> Diário da Meta</h3>
          <textarea value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder={`Como está sendo o processo de manter a meta "${selectedJourney.name}" hoje?`} className="w-full bg-slate-950/50 border border-white/5 rounded-2xl p-4 text-white text-base focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all resize-none min-h-[120px]" />
          <button onClick={handleAddNote} disabled={!newNote.trim()} className="mt-4 w-full py-4 bg-white/5 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl font-black transition-all shadow-inner disabled:opacity-30 active:scale-95 uppercase tracking-widest text-xs">
            Registrar Pensamento
          </button>
        </div>
        
        <div className="space-y-3 pt-2">
           <div className="flex items-center justify-between px-2 mb-2">
             <h4 className="text-xs font-bold uppercase text-slate-500 tracking-widest">Histórico de Luta</h4>
             <span className="text-[10px] bg-white/5 px-2 py-1 rounded border border-white/5 font-bold">{currentJourneyNotes.length} logs</span>
           </div>
           {currentJourneyNotes.map((note) => (
             <div key={note.id} className={`glass-pane p-5 rounded-2xl border ${note.isSystemNote ? 'border-red-500/50 bg-red-500/10' : 'border-white/5 hover:border-emerald-500/30'} flex flex-col gap-2 transition-colors`}>
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${note.isSystemNote ? 'text-red-400' : 'text-slate-500'}`}><Calendar size={12} strokeWidth={3} /> {new Date(note.createdAt).toLocaleDateString()}</span>
                  {!note.isSystemNote && <button onClick={() => deleteNote(note.id)} className="text-slate-600 hover:text-red-400 p-2 glass-button rounded-full"><Trash2 size={14}/></button>}
                </div>
                <p className={`text-base ${note.isSystemNote ? 'text-red-300 font-bold' : 'text-slate-200 font-medium'} leading-relaxed`}>{note.text}</p>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

export default JourneyDetail;
