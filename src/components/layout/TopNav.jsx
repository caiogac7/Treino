import React from 'react';
import { User, ArrowLeft, MessageSquare } from 'lucide-react';

const TopNav = ({ 
  currentView, 
  setCurrentView, 
  user, 
  userProfile, 
  patientMode, 
  selectedRoutine, 
  selectedJourney, 
  selectedExercise,
  showToast,
  fetchData,
  API_URL,
  setShowFeedbackModal
}) => {
  if (['dashboard', 'routines', 'diet', 'journey_list', 'progress_tab', 'nutritionist_dashboard', 'feedback_admin'].includes(currentView)) {
    return (
      <div className="bg-slate-950/80 backdrop-blur-3xl sticky top-0 z-40 border-b border-white/5">
        <div className="max-w-md mx-auto pt-8 pb-5 px-6 flex justify-between items-center gap-4">
          <div className="flex items-center gap-3 flex-1 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-white/10 p-0.5 shrink-0 overflow-hidden shadow-lg">
              <img src="/favicon.ico" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 truncate md:text-3xl">
              {currentView === 'dashboard' && (patientMode ? `Paciente: ${patientMode.name.split(' ')[0]}` : 'Visão Geral')}
                {currentView === 'routines' && 'Treinos'}
                {currentView === 'diet' && 'Nutrição'}
                {currentView === 'journey_list' && 'Minhas Metas'}
                {currentView === 'progress_tab' && 'Evolução'}
                {currentView === 'nutritionist_dashboard' && 'Meus Alunos'}
                {currentView === 'profile' && 'Meu Perfil'}
                {currentView === 'feedback_admin' && 'Painel Admin'}
              </h1>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowFeedbackModal(true)}
              className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 hover:text-white transition-all active:scale-95 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.1)]"
              title="Sugerir Melhoria"
            >
              <MessageSquare size={18} />
            </button>
            <button 
              onClick={() => setCurrentView('profile')}
              className="w-12 h-12 rounded-2xl border-2 border-emerald-500/30 overflow-hidden bg-slate-900 flex items-center justify-center hover:border-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)] active:scale-90 shrink-0"
            >
              {userProfile?.profile_picture_url ? (
                <img src={`${API_URL}/view_blob?url=${encodeURIComponent(userProfile.profile_picture_url)}&token=${user?.token}`} className="w-full h-full object-cover" />
              ) : (
                <User className="text-emerald-400" size={24} />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="bg-slate-950/80 backdrop-blur-3xl sticky top-0 z-40 border-b border-white/5 shadow-2xl">
      <div className="max-w-md mx-auto pt-8 pb-5 px-4 flex items-center gap-4">
        <button onClick={() => {
          if (currentView === 'workout_day') setCurrentView('routines');
          if (currentView === 'exercise_detail') setCurrentView('workout_day');
          if (currentView === 'journey_detail') setCurrentView('journey_list');
          if (currentView === 'add_patient') setCurrentView('nutritionist_dashboard');
          if (currentView === 'profile') setCurrentView('dashboard');
          if (currentView === 'feedback_admin') setCurrentView('dashboard');
        }} className="flex items-center gap-2 glass-button text-slate-300 px-4 py-2.5 rounded-2xl transition-all hover:text-white active:scale-95 font-semibold">
          <ArrowLeft size={20} /> Voltar
        </button>
        <div className="flex-1 overflow-hidden pr-4">
          <h2 className="text-white font-black truncate text-xl uppercase tracking-wider">
            {currentView === 'workout_day' ? selectedRoutine?.name : currentView === 'journey_detail' ? selectedJourney?.name : currentView === 'profile' ? 'Meu Perfil' : selectedExercise?.name}
          </h2>
        </div>
      </div>
    </div>
  );
};

export default TopNav;
