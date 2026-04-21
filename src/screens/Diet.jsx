import React from 'react';
import { Apple, Loader2, Upload, Eye, ChevronDown, Award, X, CheckCircle2, Calculator, Camera, Send, History, ChevronRight, Edit2, Trash2 } from 'lucide-react';

const Diet = ({ 
  dietPlan, 
  handleDietUpload, 
  isImportingDiet, 
  userProfile, 
  user, 
  API_URL, 
  showDietDetails, 
  setShowDietDetails, 
  dietPreview, 
  setDietPreview, 
  mealText, 
  setMealText, 
  mealImageRef, 
  setMealFile, 
  mealFile, 
  handleCalculateMeal, 
  isCalculatingMeal, 
  todaysFoodLogs, 
  setEditingFoodLog, 
  setShowEditFoodModal, 
  deleteFoodLog,
  showToast
}) => {
  return (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-2xl font-black text-white flex items-center gap-3">
          <Apple className="text-rose-400" size={28} /> Nutrição
        </h2>
        <div className="flex items-center gap-2">
           <input type="file" accept="application/pdf,image/*" className="hidden" id="dietPdf" onChange={handleDietUpload} />
           <button 
             onClick={() => document.getElementById('dietPdf')?.click()}
             disabled={isImportingDiet}
             className="bg-white/5 border border-white/10 hover:bg-white/10 text-rose-400 p-3 rounded-2xl transition-all active:scale-95 flex items-center gap-2 shadow-lg"
             title="Atualizar Dieta"
           >
             {isImportingDiet ? <Loader2 className="animate-spin" size={20}/> : <Upload size={20}/>}
           </button>
           {userProfile?.diet_pdf_url && (
              <button 
                onClick={() => window.open(`${API_URL}/view_blob?url=${encodeURIComponent(userProfile.diet_pdf_url)}&token=${user?.token}`, '_blank')}
                className="bg-white/5 border border-white/10 text-slate-400 p-3 rounded-2xl hover:text-white transition-all shadow-lg"
              >
                <Eye size={20}/>
              </button>
           )}
        </div>
      </div>

      {dietPlan && (
        <div className="bg-gradient-to-br from-rose-950/40 via-orange-950/20 to-slate-950 border border-rose-500/20 rounded-[2.5rem] p-6 shadow-2xl relative overflow-hidden group transition-all duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          
          <button 
            onClick={() => setShowDietDetails(!showDietDetails)}
            className="w-full flex justify-between items-center relative z-10 text-left"
          >
            <div>
              <h3 className="text-rose-400 font-bold mb-1 text-[10px] uppercase tracking-widest flex items-center gap-2"><Award size={14}/> Plano Atual</h3>
              <p className="text-white text-2xl font-black">{dietPlan.targetCalories || 2000} <span className="text-sm font-semibold text-rose-200/50">kcal/dia</span></p>
            </div>
            <div className={`p-2 rounded-xl bg-white/5 text-slate-400 transition-transform duration-300 ${showDietDetails ? 'rotate-180' : ''}`}>
              <ChevronDown size={20} />
            </div>
          </button>
          
          {showDietDetails && (
            <div className="mt-6 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="grid grid-cols-3 gap-3 relative z-10">
                <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5 text-center">
                  <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Prot</p>
                  <p className="text-lg font-black text-white">{dietPlan.targetProtein}g</p>
                </div>
                <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5 text-center">
                  <p className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-1">Carbs</p>
                  <p className="text-lg font-black text-white">{dietPlan.targetCarbs}g</p>
                </div>
                <div className="bg-slate-950/50 p-3 rounded-2xl border border-white/5 text-center">
                  <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-1">Gord</p>
                  <p className="text-lg font-black text-white">{dietPlan.targetFat}g</p>
                </div>
              </div>

              <div className="space-y-3 relative z-10 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar border-t border-white/5 pt-4">
                {dietPlan.meals?.map((meal, idx) => (
                  <div key={idx} className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 hover:border-rose-500/20 transition-colors">
                    <h4 className="text-sm font-black text-rose-300">{meal.name}</h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{meal.details}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {dietPreview && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-[2.5rem] p-6 animate-in zoom-in-95 duration-500 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-8 -mt-8"></div>
          <div className="flex justify-between items-center mb-4 relative z-10">
            <h4 className="text-emerald-400 font-black text-xs uppercase tracking-widest flex items-center gap-2">
              <CheckCircle2 size={16}/> Dieta Extraída
            </h4>
            <button onClick={() => setDietPreview(null)} className="text-slate-500 hover:text-white p-1"><X size={18}/></button>
          </div>
          <div className="space-y-4 relative z-10">
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-white/5">
                <p className="text-[9px] text-slate-500 uppercase font-black mb-1">Calorias</p>
                <p className="text-lg font-black text-white">{dietPreview.target_calories || dietPreview.targetCalories} kcal</p>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-2xl border border-white/5">
                <p className="text-[9px] text-slate-500 uppercase font-black mb-1">Proteína</p>
                <p className="text-lg font-black text-white">{dietPreview.target_protein || dietPreview.targetProtein}g</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="glass-pane rounded-[2rem] p-6 shadow-2xl relative">
        <h3 className="font-black text-white mb-5 flex items-center gap-3 text-sm uppercase tracking-widest text-slate-400"><Calculator size={18} className="text-emerald-400"/> Diário de I.A</h3>
        <div className="bg-slate-950/80 border border-white/10 rounded-[1.5rem] p-5">
          <textarea 
            placeholder="O que você comeu? Descreva ou tire foto..."
            className="w-full bg-transparent border-none text-slate-200 placeholder-slate-600 outline-none resize-none min-h-[120px]"
            value={mealText}
            onChange={(e) => setMealText(e.target.value)}
          />
          <div className="flex justify-between items-center mt-4">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={mealImageRef} 
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setMealFile(file);
                  showToast("Foto da refeição selecionada!");
                }
              }} 
            />
            <button type="button" onClick={() => mealImageRef.current?.click()} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-slate-300 text-sm font-bold transition-all">
              <Camera size={18} className={mealFile ? "text-emerald-400" : "text-slate-400"} /> 
              {mealFile ? 'Foto Pronta' : 'Tirar Foto'}
            </button>
            <button 
              onClick={handleCalculateMeal}
              disabled={isCalculatingMeal || (!mealText.trim() && !mealFile)}
              className="bg-gradient-to-r from-rose-500 to-orange-500 px-6 py-2 rounded-xl text-white font-black text-sm uppercase tracking-widest hover:scale-105 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {isCalculatingMeal ? <Loader2 className="animate-spin" size={18}/> : <><Send size={18} /> Calcular</>}
            </button>
          </div>
        </div>
      </div>

      {todaysFoodLogs.length > 0 && (
        <div className="space-y-4 pt-2">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-2"><History size={14} className="inline mr-1 text-rose-400" /> Histórico de Hoje</h2>
          {todaysFoodLogs.map(log => (
            <div key={log.id} className="relative overflow-x-auto snap-x snap-mandatory scrollbar-hide">
              <div className="flex h-full min-w-[120%]">
                <div className="snap-start w-[85%] shrink-0">
                  <div className="glass-pane rounded-[2rem] p-5 shadow-lg border border-white/5 flex items-center justify-between">
                    <div>
                      <h4 className="font-black text-white text-lg leading-tight mb-1">{log.summary}</h4>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-rose-300">
                        <span className="bg-rose-500/20 px-2 py-0.5 rounded-md">{log.calories} kcal</span>
                        <span className="text-slate-400">•</span>
                        <span>{log.protein}g P</span>
                        <span className="text-slate-400">•</span>
                        <span>{log.carbs}g C</span>
                        <span className="text-slate-400">•</span>
                        <span>{log.fat}g G</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-600 animate-pulse ml-2" />
                  </div>
                </div>
                <div className="snap-end flex gap-2 pl-3 items-center w-[35%]">
                  <button 
                    onClick={() => { setEditingFoodLog({...log}); setShowEditFoodModal(true); }} 
                    className="h-[80%] flex-1 bg-indigo-600 text-white rounded-2xl flex flex-col items-center justify-center gap-1 font-black text-[10px] uppercase shadow-lg active:scale-95 transition-transform"
                  >
                    <Edit2 size={16} /> Edit
                  </button>
                  <button 
                    onClick={() => deleteFoodLog(log.id)} 
                    className="h-[80%] flex-1 bg-rose-600 text-white rounded-2xl flex flex-col items-center justify-center gap-1 font-black text-[10px] uppercase shadow-lg active:scale-95 transition-transform mr-4"
                  >
                    <Trash2 size={16} /> Del
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Diet;
