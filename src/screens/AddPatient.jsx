import React from 'react';

const AddPatient = ({ 
  addPatientEmail, 
  setAddPatientEmail, 
  apiPost, 
  showToast, 
  setCurrentView, 
  fetchData 
}) => {
  const handleAddPatient = async () => {
    try {
      await apiPost('/patients', { patient_email: addPatientEmail });
      showToast('Aluno vinculado!');
      setCurrentView('nutritionist_dashboard');
      fetchData();
    } catch (e) {
      showToast('Erro', 'error');
    }
  };

  return (
    <div className="space-y-6 pb-10 animate-in slide-in-from-right-8 duration-500 pt-8">
      <div className="glass-pane p-6 rounded-[2rem]">
         <label className="text-xs text-slate-400 uppercase font-black tracking-widest mb-2 block">Email do Aluno</label>
         <input 
           type="email" 
           value={addPatientEmail} 
           onChange={e => setAddPatientEmail(e.target.value)} 
           className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 px-4 text-white outline-none focus:border-emerald-500 mb-4" 
           placeholder="aluno@email.com"
         />
         <button onClick={handleAddPatient} className="w-full bg-emerald-500 text-slate-950 font-black py-4 rounded-xl">Vincular Agora</button>
      </div>
    </div>
  );
};

export default AddPatient;
