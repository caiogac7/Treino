import { User, Camera, Loader2, Phone, Lock, ChevronRight, X, RefreshCw, AlertTriangle, FileText } from 'lucide-react';
import logo from '../assets/logo.png';

const Profile = ({ 
  userProfile, 
  API_URL, 
  user, 
  isUpdatingProfile, 
  handleUpdateProfile, 
  editName, 
  setEditName, 
  editEmail,
  setEditEmail,
  editPhone, 
  setEditPhone, 
  newPass, 
  setNewPass, 
  handleChangePassword, 
  handleLogout, 
  handleResetAccount 
}) => {
  return (
    <div className="space-y-6 pb-20 animate-in slide-in-from-right-8 duration-500">
      {/* AVATAR UPLOAD */}
      <div className="flex flex-col items-center gap-4 py-6">
        <div className="relative group">
          <div className="w-32 h-32 rounded-[2.5rem] border-4 border-emerald-500/20 overflow-hidden bg-slate-900 shadow-2xl relative">
            {userProfile?.profile_picture_url ? (
              <img src={`${API_URL}/view_blob?url=${encodeURIComponent(userProfile.profile_picture_url)}&token=${user?.token}`} className="w-full h-full object-cover" alt="Profile" />
            ) : (
              <User className="w-full h-full p-8 text-slate-700" />
            )}
            {isUpdatingProfile && (
              <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center">
                <Loader2 className="animate-spin text-emerald-400" size={32} />
              </div>
            )}
          </div>
          <button 
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = 'image/*';
              input.onchange = (e) => {
                const file = e.target.files[0];
                if (file) handleUpdateProfile({ photo: file });
              };
              input.click();
            }}
            className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-3 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all"
          >
            <Camera size={20} />
          </button>
        </div>
        <div className="text-center">
          <h3 className="text-white font-black text-xl">{userProfile?.name}</h3>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{userProfile?.role === 'nutritionist' ? 'Nutricionista' : 'Atleta'}</p>
        </div>
      </div>

      {/* BASIC INFO */}
      <div className="glass-pane rounded-[2rem] p-6 space-y-5 border border-white/5">
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block px-1">Nome de Exibição</label>
            <div className="relative">
              <input 
                type="text" 
                value={editName} 
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-slate-950/50 border border-white/10 rounded-2xl py-3.5 px-12 text-white font-bold outline-none focus:border-emerald-500/50 transition-all"
              />
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block px-1">Email</label>
            <div className="relative">
              <input 
                type="email" 
                value={editEmail} 
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full bg-slate-950/50 border border-white/10 rounded-2xl py-3.5 px-12 text-white font-bold outline-none focus:border-emerald-500/50 transition-all"
              />
              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block px-1">WhatsApp / Telefone</label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="(00) 00000-0000"
                value={editPhone} 
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full bg-slate-950/50 border border-white/10 rounded-2xl py-3.5 px-12 text-white font-bold outline-none focus:border-emerald-500/50 transition-all"
              />
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
            </div>
          </div>

          <button 
            onClick={() => handleUpdateProfile({ name: editName, email: editEmail, phone: editPhone })}
            disabled={isUpdatingProfile || (editName === userProfile?.name && editEmail === userProfile?.email && editPhone === userProfile?.phone)}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95 disabled:opacity-30 disabled:shadow-none"
          >
            Salvar Alterações
          </button>
        </div>
      </div>

      {/* SECURITY */}
      <div className="glass-pane rounded-[2rem] p-6 space-y-5 border border-white/5">
        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Lock size={14} className="text-indigo-400" /> Segurança</h4>
        <div className="space-y-4">
          <div className="relative">
            <input 
              type="password" 
              placeholder="Nova Senha"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="w-full bg-slate-950/50 border border-white/10 rounded-2xl py-3.5 px-12 text-white font-bold outline-none focus:border-indigo-500/50 transition-all"
            />
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={18} />
          </div>
          <button 
            onClick={() => { handleChangePassword(newPass); setNewPass(''); }}
            disabled={!newPass || newPass.length < 6}
            className="w-full bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all hover:bg-indigo-500/30 active:scale-95 disabled:opacity-30"
          >
            Alterar Senha
          </button>
        </div>
      </div>

      {/* ACTIONS */}
      <div className="space-y-3 px-2">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center justify-between p-5 bg-white/5 border border-white/5 rounded-[1.5rem] hover:bg-red-500/5 hover:border-red-500/20 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-500/10 rounded-xl text-red-500 group-hover:scale-110 transition-transform"><X size={20} /></div>
            <div className="text-left">
              <p className="text-white font-bold">Sair da Conta</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Encerrar sessão atual</p>
            </div>
          </div>
          <ChevronRight size={18} className="text-slate-600 group-hover:text-red-400" />
        </button>

        <button 
          onClick={handleResetAccount}
          className="w-full flex items-center justify-between p-5 bg-rose-500/5 border border-rose-500/10 rounded-[1.5rem] hover:bg-rose-500/10 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500/20 rounded-xl text-rose-500"><RefreshCw size={20} /></div>
            <div className="text-left">
              <p className="text-rose-400 font-bold">Resetar Dados</p>
              <p className="text-[10px] text-rose-500 font-bold uppercase tracking-tighter leading-none">Limpar histórico e metas</p>
            </div>
          </div>
          <AlertTriangle size={18} className="text-rose-500/50" />
        </button>
      </div>

      {/* BRANDING FOOTER */}
      <div className="pt-8 pb-4 flex flex-col items-center gap-2 opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-white/10 p-0.5 overflow-hidden">
          <img src={logo} alt="Logo" className="w-full h-full object-cover" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Versão 2.4.0 • Treino & Dieta</p>
      </div>
    </div>
  );
};

export default Profile;
