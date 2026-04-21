import React from 'react';
import { Loader2, CheckCircle2, ChevronRight, MessageSquare, Calendar, User, Info } from 'lucide-react';

const FeedbackAdmin = ({ 
  isLoadingAdminFeedbacks, 
  adminFeedbacks, 
  handleUpdateFeedbackStatus 
}) => {
  return (
    <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="px-2">
        <h2 className="text-2xl font-black text-white flex items-center gap-3">
          <MessageSquare className="text-indigo-400" size={28} /> Admin Feedbacks
        </h2>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Gerencie os relatos dos usuários</p>
      </div>

      {isLoadingAdminFeedbacks ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-indigo-500" size={40} />
        </div>
      ) : (
        <div className="space-y-4">
          {adminFeedbacks.map(f => (
            <div key={f.id} className="glass-pane rounded-[2rem] p-6 border border-white/5 relative overflow-hidden group">
              <div className={`absolute top-0 right-0 w-1.5 h-full ${f.status === 'Resolvido' ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${f.type === 'Erro' ? 'bg-rose-500/20 text-rose-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                    {f.type}
                  </span>
                  <span className="text-slate-600 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
                    <Calendar size={12} /> {new Date(f.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="relative group/status">
                  <select 
                    value={f.status} 
                    onChange={(e) => handleUpdateFeedbackStatus(f.id, e.target.value)}
                    className={`bg-slate-950 border border-white/10 rounded-lg py-1 px-2 text-[10px] font-black uppercase tracking-widest outline-none transition-all ${f.status === 'Resolvido' ? 'text-emerald-400 border-emerald-500/30' : 'text-indigo-400 border-indigo-500/30'}`}
                  >
                    <option value="Pendente">Pendente</option>
                    <option value="Em análise">Em análise</option>
                    <option value="Resolvido">Resolvido</option>
                  </select>
                </div>
              </div>

              <p className="text-white font-medium leading-relaxed mb-4">{f.message}</p>
              
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest">
                  <User size={14} className="text-indigo-400/50" /> {f.user_email}
                </div>
                {f.status === 'Resolvido' && (
                  <CheckCircle2 className="text-emerald-500" size={16} />
                )}
              </div>
            </div>
          ))}

          {adminFeedbacks.length === 0 && (
            <div className="text-center py-20 bg-white/5 rounded-[2rem] border border-dashed border-white/10">
              <Info className="mx-auto text-slate-700 mb-2" size={32} />
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Nenhum feedback encontrado</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FeedbackAdmin;
