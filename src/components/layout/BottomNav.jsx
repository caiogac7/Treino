import React from 'react';
import { LayoutDashboard, Dumbbell, Apple, Heart, Camera, MessageSquare } from 'lucide-react';

const BottomNav = ({ 
  currentView, 
  setCurrentView, 
  user, 
  userProfile, 
  fetchAdminFeedbacks 
}) => {
  if (user?.role === 'nutritionist' || !['dashboard', 'routines', 'workout_day', 'exercise_detail', 'diet', 'journey_list', 'journey_detail', 'progress', 'feedback_admin'].includes(currentView)) {
    return null;
  }

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-2xl border-t border-white/5 pb-safe pt-2 px-2 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] z-50">
      <div className="max-w-md mx-auto flex justify-between gap-1 overflow-x-auto custom-scrollbar">
          <button onClick={() => setCurrentView('dashboard')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'dashboard' ? 'text-indigo-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
            <LayoutDashboard size={22} strokeWidth={currentView === 'dashboard' ? 3 : 2} /> 
            <span className="text-[9px] font-black uppercase tracking-widest">Visão Geral</span>
          </button>
          
          <button onClick={() => setCurrentView('routines')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${(['routines', 'workout_day', 'exercise_detail'].includes(currentView)) ? 'text-indigo-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
            <Dumbbell size={22} strokeWidth={(['routines', 'workout_day', 'exercise_detail'].includes(currentView)) ? 3 : 2} /> 
            <span className="text-[9px] font-black uppercase tracking-widest">Treinos</span>
          </button>

          <button onClick={() => setCurrentView('diet')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'diet' ? 'text-rose-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
            <Apple size={22} strokeWidth={currentView === 'diet' ? 3 : 2} /> 
            <span className="text-[9px] font-black uppercase tracking-widest">Nutrição</span>
          </button>

          <button onClick={() => setCurrentView('journey_list')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${(['journey_list', 'journey_detail'].includes(currentView)) ? 'text-emerald-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
            <Heart size={22} strokeWidth={(['journey_list', 'journey_detail'].includes(currentView)) ? 3 : 2} /> 
            <span className="text-[9px] font-black uppercase tracking-widest">As Metas</span>
          </button>

          <button onClick={() => setCurrentView('progress')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'progress' ? 'text-indigo-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
            <Camera size={22} strokeWidth={currentView === 'progress' ? 3 : 2} /> 
            <span className="text-[9px] font-black uppercase tracking-widest">Evolução</span>
          </button>

          {(userProfile?.role === 'dev' || currentView === 'feedback_admin') && (
            <button onClick={() => { setCurrentView('feedback_admin'); fetchAdminFeedbacks(); }} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'feedback_admin' ? 'text-amber-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
              <MessageSquare size={22} strokeWidth={currentView === 'feedback_admin' ? 3 : 2} /> 
              <span className="text-[9px] font-black uppercase tracking-widest">Admin</span>
            </button>
          )}
      </div>
    </div>
  );
};

export default BottomNav;
