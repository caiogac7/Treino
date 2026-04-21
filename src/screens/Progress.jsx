import React from 'react';
import { Images, Camera, X, Loader2, Save, Trash2 } from 'lucide-react';

const Progress = ({ 
  newProgressWeight, 
  setNewProgressWeight, 
  progressInputRef, 
  progressUploadFiles, 
  setProgressUploadFiles, 
  showToast, 
  newProgressNotes, 
  setNewProgressNotes, 
  handleAddProgress, 
  isPhotoUploading, 
  progressSnapshots, 
  API_URL, 
  user, 
  deleteProgress 
}) => {
  return (
    <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-pane rounded-[2rem] p-6 shadow-2xl relative">
        <h3 className="font-black text-white mb-5 flex items-center gap-3 text-sm uppercase tracking-widest text-slate-400"><Images size={18} className="text-emerald-400"/> Nova Evolução HD</h3>
        <form onSubmit={handleAddProgress} className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[10px] text-slate-400 block uppercase font-black tracking-widest mb-2">Peso (kg)</label>
              <input type="number" step="0.1" value={newProgressWeight} onChange={(e)=>setNewProgressWeight(e.target.value)} className="w-full bg-slate-950/80 border border-white/10 rounded-xl py-3 px-4 text-white text-lg font-black outline-none" placeholder="Ex: 80.5" />
            </div>
            <div className="flex-1">
               <label className="text-[10px] text-slate-400 block uppercase font-black tracking-widest mb-2">Fotos (HD)</label>
               <input type="file" accept="image/*" multiple className="hidden" ref={progressInputRef} onChange={(e)=>{
                 const files = Array.from(e.target.files || []);
                 if(files.length > 0) {
                   setProgressUploadFiles(prev => [...prev, ...files]);
                   showToast(`${files.length} foto(s) detectada(s)!`, "info");
                   e.target.value = null;
                 }
               }} />
               <button type="button" onClick={() => progressInputRef.current?.click()} className={`w-full border rounded-xl py-3 px-4 font-bold flex justify-center items-center gap-2 transition-all ${progressUploadFiles.length > 0 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}`}>
                 <Camera size={20}/> {progressUploadFiles.length > 0 ? `${progressUploadFiles.length} foto(s) selecionada(s)` : 'Adicionar Foto'}
               </button>
            </div>
          </div>

          {progressUploadFiles.length > 0 && (
            <div className="flex gap-3 overflow-x-auto py-4 px-2 bg-slate-900/50 rounded-2xl border border-white/5 scrollbar-hide">
              {progressUploadFiles.map((file, idx) => (
                <div key={idx} className="relative w-24 h-24 shrink-0">
                  <img 
                    src={URL.createObjectURL(file)} 
                    className="w-full h-full object-cover rounded-xl border-2 border-white/10 shadow-lg" 
                    alt="Preview" 
                  />
                  <button 
                    type="button" 
                    onClick={() => setProgressUploadFiles(prev => prev.filter((_, i) => i !== idx))} 
                    className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1.5 shadow-[0_0_10px_rgba(244,63,94,0.4)] hover:bg-rose-600 transition-colors z-10"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <textarea value={newProgressNotes} onChange={(e)=>setNewProgressNotes(e.target.value)} placeholder="Como você se sente hoje? Observações sobre o shape, pump, etc..." className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-4 text-white text-base focus:outline-none focus:border-indigo-500 transition-all resize-none min-h-[100px]" />
          </div>

          <button type="submit" disabled={isPhotoUploading || (progressUploadFiles.length === 0 && !newProgressWeight)} className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95 disabled:opacity-30 uppercase tracking-widest flex items-center justify-center gap-2">
            {isPhotoUploading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            Salvar Evolução
          </button>
        </form>
      </div>
      
      {progressSnapshots.map(snap => {
        const photos = snap.photos_json ? (typeof snap.photos_json === 'string' ? JSON.parse(snap.photos_json) : snap.photos_json) : [snap.photo_url];
        return (
          <div key={snap.id} className="relative group glass-pane rounded-[2rem] overflow-hidden shadow-2xl border border-white/5 mx-auto max-w-sm">
             <div className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide">
               {photos.map((url, i) => {
                 const displayUrl = url.includes('blob.vercel-storage.com') 
                    ? `${API_URL}/view_blob?url=${encodeURIComponent(url)}&token=${user?.token}` 
                    : url;
                 return <img key={i} src={displayUrl} className="w-full aspect-[3/4] object-cover snap-center flex-shrink-0" alt={`Progresso ${i}`} />;
               })}
             </div>
             <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-20 pointer-events-none">
                <h4 className="text-white font-black text-2xl">{snap.weight} kg</h4>
                <p className="text-emerald-400 text-sm font-bold uppercase tracking-widest mb-2">{new Date(snap.date).toLocaleDateString()}</p>
                {snap.notes && <p className="text-slate-300 text-sm italic">{snap.notes}</p>}
                {photos.length > 1 && <p className="text-[10px] text-white/50 mt-2 font-bold uppercase tracking-tighter">Arraste para o lado para ver mais fotos ({photos.length})</p>}
             </div>
             <button onClick={()=>deleteProgress(snap.id)} className="absolute top-4 right-4 bg-black/50 p-3 rounded-full text-white/50 hover:text-red-400 backdrop-blur-md opacity-0 group-hover:opacity-100 z-10"><Trash2 size={20}/></button>
          </div>
        );
      })}
    </div>
  );
};

export default Progress;
