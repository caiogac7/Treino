import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Flame, Droplets, Apple, Dumbbell, Calendar, 
  History, Activity, CheckCircle2, ChevronRight, ChevronDown, 
  Play, LayoutDashboard, Save,
  UtensilsCrossed, Award, ImageOff, Camera, Loader2, Trash2,
  Images, FileText, PieChart, Send, X, ArrowLeft, Upload,
  Heart, Edit2, Edit3, AlertTriangle, RefreshCw, Plus, Target,
  Calculator, Eye, User, Settings, Phone, Lock, Sparkles, Zap, MessageSquare
} from 'lucide-react';
import LoginScreen from './Login';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// --- BANCO DE GIFS DE EXERCÍCIO ---
const exerciseDatabase = {
  'supino_reto': { name: 'Supino Reto', gif: 'https://placehold.co/600x400/1e293b/818cf8?text=GIF:+Supino+Reto' },
  'supino_inclinado': { name: 'Supino Inclinado', gif: 'https://placehold.co/600x400/1e293b/818cf8?text=GIF:+Supino+Inclinado' },
  'crucifixo': { name: 'Crucifixo', gif: 'https://placehold.co/600x400/1e293b/818cf8?text=GIF:+Crucifixo' },
  'desenvolvimento': { name: 'Desenvolvimento', gif: 'https://placehold.co/600x400/1e293b/818cf8?text=GIF:+Desenvolvimento' },
  'elevacao_lateral': { name: 'Elevação Lateral', gif: 'https://placehold.co/600x400/1e293b/818cf8?text=GIF:+Elevacao+Lateral' },
  'triceps_polia': { name: 'Tríceps na Polia', gif: 'https://placehold.co/600x400/1e293b/818cf8?text=GIF:+Triceps+Polia' },
  'triceps_testa': { name: 'Tríceps Testa', gif: 'https://placehold.co/600x400/1e293b/818cf8?text=GIF:+Triceps+Testa' }
};

// --- FRASES MOTIVACIONAIS DIÁRIAS ---
const MOTIVATIONAL_QUOTES = [
  "Um dia de cada vez. A jornada de mil milhas começa com um único passo.",
  "O sucesso é a soma de pequenos esforços repetidos dia após dia.",
  "Sua nova vida vai custar a sua velha vida. E vai valer a pena.",
  "A maior glória não é nunca cair, mas levantar-se sempre que caímos.",
  "Você é muito mais forte do que a sua melhor desculpa.",
  "O que o ontem tirou de nós, o hoje nos dá a chance de reconstruir.",
  "A recuperação é uma jornada, não um destino. Aproveite o caminho.",
  "Foque em onde você quer chegar, não no que você está deixando para trás.",
  "O progresso não é linear, mas cada passo à frente conta.",
  "A dor da disciplina pesa gramas, a dor do arrependimento pesa toneladas."
];

// Helpers Globais
const getToday = () => new Date().toLocaleDateString('en-CA');
const getYesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString('en-CA'); };

const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getTimestampFromDateString = (dateStr) => {
  if (!dateStr) return Date.now();
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).getTime();
};

const calculateDaysSober = (startDateTs, nowTs) => {
  if (!startDateTs) return 0;
  const start = new Date(startDateTs); start.setHours(0, 0, 0, 0);
  const current = new Date(nowTs); current.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

const findGifForExercise = (exerciseName, cachedGifs = {}) => {
  const normalize = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const searchName = normalize(exerciseName);
  
  if (cachedGifs[exerciseName]) return cachedGifs[exerciseName];

  for (const key in exerciseDatabase) {
    const dbName = normalize(exerciseDatabase[key].name);
    if (searchName.includes(dbName) || dbName.includes(searchName)) return exerciseDatabase[key].gif;
  }
  return 'https://placehold.co/600x400/1e293b/475569?text=Carregando+GIF...';
};

// --- UI Components ---
const MediaViewer = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  return (
    <div className="w-full h-full relative flex items-center justify-center glass-pane rounded-[2rem] overflow-hidden group">
      {isLoading && !hasError && <Activity className="absolute text-indigo-400 animate-spin" size={32} />}
      {hasError ? (
        <div className="flex flex-col items-center text-slate-500 p-4 text-center">
          <ImageOff size={40} className="mb-2 opacity-50" /><p className="text-sm font-medium">Sem imagem vinculada.</p>
        </div>
      ) : (
        <>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <img src={src} alt={alt} className={`w-full h-full object-cover transition-all duration-700 ${isLoading ? 'scale-110 blur-md opacity-0' : 'scale-100 blur-0 opacity-100 group-hover:scale-105'}`} onLoad={() => setIsLoading(false)} onError={() => { setHasError(true); setIsLoading(false); }} />
        </>
      )}
    </div>
  );
};

const Toast = ({ message, type, onClose }) => {
  useEffect(() => { const timer = setTimeout(onClose, 2500); return () => clearTimeout(timer); }, [onClose]);
  const colors = type === 'error' ? 'bg-rose-500/20 border-rose-500/50 text-rose-200' : type === 'info' ? 'bg-blue-500/20 border-blue-500/50 text-blue-200' : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200';
  return <div className={`fixed top-safe left-1/2 -translate-x-1/2 z-[100] px-6 py-3.5 mt-4 rounded-2xl border backdrop-blur-xl animate-in slide-in-from-top-4 w-11/12 max-w-sm text-center shadow-2xl font-semibold tracking-wide ${colors}`}>{message}</div>;
};

// --- APP ---
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Navigation & UI States
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedRoutine, setSelectedRoutine] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [isImportingDiet, setIsImportingDiet] = useState(false);
  const [isCalculatingMeal, setIsCalculatingMeal] = useState(false);
  const [showDietDetails, setShowDietDetails] = useState(false);
  
  // Inputs
  const [newLog, setNewLog] = useState({ weight: '', sets: '', reps: '' });
  const [mealText, setMealText] = useState('');
  const [mealFile, setMealFile] = useState(null);
  const [mealPreview, setMealPreview] = useState(null);
  const [exerciseGifs, setExerciseGifs] = useState({}); // { 'Supino Reto': 'url' }
  
  // Refs
  const fileInputRef = useRef(null);
  const dietInputRef = useRef(null);
  const mealImageRef = useRef(null);
  const progressInputRef = useRef(null);

  // Firestore Data (Treino e Dieta)
  const [stats, setStats] = useState({ streak: 0, lastWorkoutDate: '', water: 0, waterDate: '' });
  const [logs, setLogs] = useState([]); 
  const [routines, setRoutines] = useState([]); 
  const [foodLogs, setFoodLogs] = useState([]); 
  const [dietPlan, setDietPlan] = useState(null); 
  const [patients, setPatients] = useState([]);
  const [patientMode, setPatientMode] = useState(null);
  const [routineInputText, setRoutineInputText] = useState('');
  const [routineInputFiles, setRoutineInputFiles] = useState([]);
  const [editingFoodLog, setEditingFoodLog] = useState(null);
  const [showEditFoodModal, setShowEditFoodModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackType, setFeedbackType] = useState('Melhoria');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [adminFeedbacks, setAdminFeedbacks] = useState([]);
  const [isLoadingAdminFeedbacks, setIsLoadingAdminFeedbacks] = useState(false);
  const [progressSnapshots, setProgressSnapshots] = useState([]);
  const [progressUploadFiles, setProgressUploadFiles] = useState([]);
  const [newProgressNotes, setNewProgressNotes] = useState('');
  const [newProgressWeight, setNewProgressWeight] = useState('');
  const [userProfile, setUserProfile] = useState({});
  const [dietPreview, setDietPreview] = useState(null);

  // --- JORNADA (MÚLTIPLAS METAS) STATES ---
  const [journeys, setJourneys] = useState([]);
  const [selectedJourney, setSelectedJourney] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [now, setNow] = useState(Date.now());
  const [inputDate, setInputDate] = useState(getTodayString());
  const [newJourneyName, setNewJourneyName] = useState('');
  
  // Modals Jornada
  const [showAddJourneyModal, setShowAddJourneyModal] = useState(false);
  const [showEditDateModal, setShowEditDateModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Profile Edit States
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [newPass, setNewPass] = useState('');

  // Sync profile states when userProfile changes
  useEffect(() => {
    if (userProfile.name) setEditName(userProfile.name);
    if (userProfile.phone) setEditPhone(userProfile.phone);
  }, [userProfile]);

  const showToast = (message, type = 'success') => setToast({ show: true, message, type });

  // --- Relógio da Jornada ---
  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60000); 
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('@treino-dieta-token');
    localStorage.removeItem('@treino-dieta-role');
    setUser(null); setRoutines([]); setLogs([]); setFoodLogs([]); setJourneys([]); setDietPlan(null); setPatientMode(null); setPatients([]);
  };

  // --- BUSCAR DADOS DO BACKEND ---
  const fetchData = async () => {
    try {
      const tokenRole = localStorage.getItem('@treino-dieta-role');
      if (tokenRole === 'nutritionist' && !patientMode) {
         const ptrRes = await apiGet('/patients');
         setPatients(ptrRes || []);
         return;
      }

      const statsRes = await apiGet('/daily_stats');
      if (statsRes.error && statsRes.error.includes('Token')) { handleLogout(); return; }
      setStats({ streak: statsRes.streak || 0, lastWorkoutDate: statsRes.last_workout_date || '' });
      
      const logsRes = await apiGet('/workout_logs');
      setLogs(logsRes.map(l => ({ id: l.id, exerciseId: l.exercise_id, weight: l.weight, sets: l.sets, reps: l.reps, date: l.date, createdAt: parseInt(l.created_at) })));
      
      const routinesRes = await apiGet('/routines');
      setRoutines(routinesRes.map(r => ({ id: r.id, name: r.name, focus: r.focus, exercises: typeof r.exercises_json === 'string' ? JSON.parse(r.exercises_json) : r.exercises_json, createdAt: parseInt(r.created_at) })));
      
      const foodRes = await apiGet('/food_logs');
      setFoodLogs(foodRes.map(f => ({ id: f.id, date: f.date, summary: f.summary, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat })));
      
      const dietRes = await apiGet('/diet_plan');
      if(dietRes && dietRes.target_calories) setDietPlan({ targetCalories: dietRes.target_calories, targetProtein: dietRes.target_protein, targetCarbs: dietRes.target_carbs, targetFat: dietRes.target_fat, meals: typeof dietRes.meals_json === 'string' ? JSON.parse(dietRes.meals_json) : dietRes.meals_json });
      else setDietPlan(null);
      
      const journeysRes = await apiGet('/journeys');
      setJourneys(journeysRes.map(j => ({ id: j.id, name: j.name, startDate: parseInt(j.start_date), createdAt: parseInt(j.created_at) })));
      
      const notesRes = await apiGet('/journey_notes');
      setNotes(notesRes.map(n => ({ id: n.id, journeyId: n.journey_id, text: n.text, isSystemNote: n.is_system_note, createdAt: parseInt(n.created_at) })));

      const progRes = await apiGet('/progress_snapshots');
      if(progRes && !progRes.error) setProgressSnapshots(progRes);
    } catch(e) { console.error("Erro na busca de dados REST", e); }
  };

  const fetchProfile = async () => {
    try {
      const data = await apiGet('/profile');
      setUserProfile(data);
    } catch(err) { console.error("Erro ao buscar perfil:", err); }
  };

  useEffect(() => {
    const tk = localStorage.getItem('@treino-dieta-token');
    const rol = localStorage.getItem('@treino-dieta-role');
    if (tk) {
      setUser({ token: tk, role: rol });
      if (rol === 'nutritionist') setCurrentView('nutritionist_dashboard');
      fetchData().then(() => {
        setLoading(false);
        fetchProfile();
      });
    } else {
      setLoading(false);
    }
  }, [user?.token]);
  
  // --- BUSCAR GIF DE EXERCÍCIO (INTEGRAÇÃO GYMO) ---
  useEffect(() => {
    if (selectedExercise && !exerciseGifs[selectedExercise.name]) {
      const fetchGif = async () => {
        try {
          const res = await fetch(`${API_URL}/exercise_image/${encodeURIComponent(selectedExercise.name)}`, {
            headers: apiHeaders()
          });
          if (res.ok) {
            const data = await res.json();
            if (data.gifUrl) {
              setExerciseGifs(prev => ({ ...prev, [selectedExercise.name]: data.gifUrl }));
            }
          }
        } catch (e) {
          console.error("Erro ao buscar GIF do Gymo:", e);
        }
      };
      fetchGif();
    }
  }, [selectedExercise]);

  // --- JORNADA LÓGICA (MÚLTIPLAS METAS) ---
  const quoteOfTheDay = useMemo(() => {
    const today = new Date(now);
    const startOfYear = new Date(today.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((today - startOfYear) / (1000 * 60 * 60 * 24));
    return MOTIVATIONAL_QUOTES[dayOfYear % MOTIVATIONAL_QUOTES.length];
  }, [now]);

  const currentJourneyNotes = useMemo(() => {
    if (!selectedJourney) return [];
    return notes.filter(n => n.journeyId === selectedJourney.id);
  }, [notes, selectedJourney]);

  const apiHeaders = () => {
    const token = user?.token || localStorage.getItem('@treino-dieta-token');
    const h = { 'Content-Type': 'application/json' };
    if (token) h['Authorization'] = `Bearer ${token}`;
    if (patientMode) h['x-patient-id'] = patientMode.id;
    return h;
  };
  const apiGet = async (endpoint) => {
    const res = await fetch(`${API_URL}${endpoint}`, { headers: apiHeaders() });
    if (res.status === 401 || res.status === 403) handleLogout();
    if (!res.ok) throw new Error(`HTTP Erro ${res.status}`);
    return res.json();
  };

  const apiPost = async (endpoint, body) => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: { ...apiHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      let errorMsg = `HTTP Erro ${res.status}`;
      try {
        const data = await res.json();
        if (data.error) errorMsg = data.error;
      } catch (e) {
        // Se não for JSON, mantém o erro genérico com status
      }
      throw new Error(errorMsg);
    }
    return res;
  };

  const apiPut = async (path, body) => fetch(`${API_URL}${path}`, { method: 'PUT', headers: apiHeaders(), body: JSON.stringify(body) });
  const apiDelete = async (endpoint) => {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: apiHeaders()
    });
    if (!res.ok) throw new Error(`HTTP Erro ${res.status}`);
    return res;
  };

  const handleAddJourney = async () => {
    if (!user || !newJourneyName.trim()) return;
    try {
      await apiPost('/journeys', { id: `journey_${Date.now()}`, name: newJourneyName.trim(), start_date: getTimestampFromDateString(inputDate), created_at: Date.now() });
      setShowAddJourneyModal(false); setNewJourneyName(''); setInputDate(getTodayString()); showToast("Nova Meta Criada com Sucesso!");
      fetchData();
    } catch (e) {}
  };

  const handleEditStartDate = async () => {
    if (!user || !selectedJourney) return;
    try {
      await apiPut(`/journeys/${selectedJourney.id}`, { start_date: getTimestampFromDateString(inputDate) });
      setSelectedJourney({...selectedJourney, startDate: getTimestampFromDateString(inputDate)});
      setShowEditDateModal(false); showToast("Data ajustada!"); fetchData();
    } catch (e) {}
  };

  const handleConfirmReset = async () => {
    if (!user || !selectedJourney) return;
    try {
      const todayTs = getTimestampFromDateString(getTodayString());
      await apiPut(`/journeys/${selectedJourney.id}`, { start_date: todayTs });
      await apiPost('/journey_notes', { id: `note_${Date.now()}`, journey_id: selectedJourney.id, text: "Tive um recaída e reiniciei minha contagem. Reconhecer é o primeiro passo para recomeçar mais forte!", is_system_note: true, created_at: Date.now() });
      setSelectedJourney({...selectedJourney, startDate: todayTs});
      setShowResetModal(false); setInputDate(getTodayString()); showToast("Jornada reiniciada, força!", "info");
      fetchData();
    } catch (e) {}
  };

  const handleDeleteJourney = async (id, e) => {
    e.stopPropagation(); if (!user) return;
    await apiDelete(`/journeys/${id}`); showToast("Meta excluída.", "error"); fetchData();
  };

  const handleAddNote = async () => {
    if (!user || !newNote.trim() || !selectedJourney) return;
    try {
      await apiPost('/journey_notes', { id: `note_${Date.now()}`, journey_id: selectedJourney.id, text: newNote.trim(), is_system_note: false, created_at: Date.now() });
      setNewNote(''); fetchData();
    } catch (e) {}
  };

  // --- Resto das Funções ---
  const updateStats = async (updates) => {
    if (!user) return;
    await apiPost('/daily_stats', { streak: updates.streak || stats.streak, last_workout_date: updates.lastWorkoutDate || stats.lastWorkoutDate });
    fetchData();
  };

  const handleSaveLog = async (e) => {
    e.preventDefault();
    if (!user || !newLog.weight || !selectedExercise) return;
    const today = getToday();
    await apiPost('/workout_logs', { id: `wlog_${Date.now()}`, exercise_id: selectedExercise.id, weight: Number(newLog.weight), sets: Number(newLog.sets) || 0, reps: Number(newLog.reps) || 0, date: today, created_at: Date.now() });
    if (stats.lastWorkoutDate !== today) {
      let newStreak = stats.streak || 0;
      newStreak = (stats.lastWorkoutDate === getYesterday()) ? newStreak + 1 : 1;
      updateStats({ streak: newStreak, lastWorkoutDate: today });
    }
    showToast("Série guardada!"); fetchData();
    setCurrentView('workout_day');
  };

  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const handleUpdateProfile = async (updates) => {
    setIsUpdatingProfile(true);
    try {
      if (updates.photo) {
        updates.profilePictureBase64 = await compressImage(updates.photo, 400, 0.7);
        delete updates.photo;
      }
      await apiPost('/profile', updates);
      showToast("Perfil atualizado!");
      fetchProfile();
    } catch (err) { showToast("Erro ao atualizar", "error"); }
    setIsUpdatingProfile(false);
  };

  const handleChangePassword = async (newPassword) => {
    try {
      await apiPost('/profile/change_password', { newPassword });
      showToast("Senha alterada com sucesso!");
    } catch (err) { showToast("Erro ao mudar senha", "error"); }
  };

  const handleResetAccount = async () => {
    if (!confirm("Tem certeza? Isso apagará TODO o seu histórico de treinos, dieta e fotos. Esta ação é irreversível!")) return;
    try {
      await apiPost('/profile/reset', {});
      showToast("Sua conta foi zerada.", "info");
      fetchData();
      setCurrentView('dashboard');
    } catch (err) { showToast("Erro ao resetar", "error"); }
  };

  const handleCalculateMeal = async (e) => {
    e.preventDefault();
    if ((!mealText.trim() && !mealFile) || !user) return;
    setIsCalculatingMeal(true);
    try {
      const bodyParams = { mealText: mealText.trim() || "" };
      if (mealFile) {
        bodyParams.imageBase64 = await new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result.split(',')[1]); r.readAsDataURL(mealFile); });
      }
      const res = await apiPost('/analyze_meal', bodyParams);
      const mealData = await res.json();
      if(mealData.error) throw new Error();
      await apiPost('/food_logs', { id: `flog_${Date.now()}`, date: getToday(), original_text: mealText || "Adicionado por foto", ...mealData, created_at: Date.now() });
      setMealText(''); setMealFile(null); setMealPreview(null); showToast(`${mealData.summary} guardado!`); fetchData();
    } catch (err) { showToast("Não entendi o prato.", "error"); console.error(err); }
    setIsCalculatingMeal(false);
  };

  const handleImportRoutine = async (e) => {
    if (e) e.preventDefault();
    if (!routineInputText.trim() && routineInputFiles.length === 0) return;
    
    setIsImportingDiet(true); 
    showToast("Extraindo Treino com I.A...", "info");
    
    try {
      const imagesBase64 = [];
      for (const f of routineInputFiles) {
        imagesBase64.push(await compressImage(f, 1500, 0.7));
      }
      
      const res = await apiPost('/analyze_routine', { 
        imagesBase64, 
        textPrompt: routineInputText.trim() 
      });
      
      const md = await res.json();
      if(md.error) throw new Error(md.error);
      
      await apiPost('/routines', { 
        id: `rout_${Date.now()}`, 
        name: md.name || "Novo Treino", 
        focus: md.focus || "", 
        created_at: Date.now(), 
        exercises_json: (md.exercises || []).map((ex, i) => ({ 
          id: `ex_${Date.now()}_${i}`, 
          name: ex.name, 
          defaultSets: parseInt(ex.sets) || 3, 
          defaultReps: parseInt(ex.reps) || 12, 
          repsString: ex.reps 
        })) 
      });
      
      setRoutineInputText('');
      setRoutineInputFiles([]);
      showToast("Ficha de treino gerada com sucesso!"); 
      fetchData();
    } catch(err) { 
      showToast("Falha na extração. Tente fotos mais legíveis.", "error"); 
      console.error(err);
    }
    setIsImportingDiet(false);
  };

  const deleteRoutine = async (id, e) => { e.stopPropagation(); if (!user) return; await apiDelete(`/routines/${id}`); showToast("Treino excluído.", "error"); fetchData(); };
  const deleteFoodLog = async (id) => { if (!user) return; await apiDelete(`/food_logs/${id}`); showToast("Refeição deletada.", "error"); fetchData(); };
  const deleteNote = async (id) => { if (!user) return; await apiDelete(`/journey_notes/${id}`); showToast("Nota deletada.", "info"); fetchData(); };

  // --- FUNCOES EVOLUCAO ---
  const compressImage = (file, maxSizePx = 1200, quality = 0.75) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSizePx / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width  = Math.round(img.width  * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality).split(',')[1]);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });

  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const handleAddProgress = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (progressUploadFiles.length === 0 && !newProgressWeight.trim()) {
      showToast("Insira o peso ou uma foto", "info");
      return;
    }
    setIsPhotoUploading(true);
    try {
      const imagesBase64 = [];
      for (const file of progressUploadFiles) {
        const b64 = await compressImage(file);
        imagesBase64.push(b64);
      }
      
      await apiPost('/progress_snapshots', { 
        id: `prog_${Date.now()}`, 
        weight: Number(newProgressWeight)||0, 
        date: getToday(), 
        notes: newProgressNotes, 
        imagesBase64: imagesBase64, 
        created_at: Date.now() 
      });
      
      setProgressUploadFiles([]); 
      setNewProgressWeight(''); 
      setNewProgressNotes('');
      showToast('Evolução registrada!', 'success');
      fetchData();
    } catch(err) { 
      showToast('Erro no Upload', 'error'); 
      console.error(err);
    }
    setIsPhotoUploading(false);
  };
  // Removido handleUploadDiet legado para evitar conflitos. 
  // O App agora usa handleDietUpload (linha 505) que sincroniza com analyze_diet.

  const deleteProgress = async (id) => { await apiDelete(`/progress_snapshots/${id}`); fetchData(); };

  const handleUpdateFoodLog = async (e) => {
    e.preventDefault();
    if (!editingFoodLog || !user) return;
    try {
      await apiPost(`/food_logs/${editingFoodLog.id}`, { 
        summary: editingFoodLog.summary,
        calories: Number(editingFoodLog.calories),
        protein: Number(editingFoodLog.protein),
        carbs: Number(editingFoodLog.carbs),
        fat: Number(editingFoodLog.fat)
      }, 'PUT');
      setEditingFoodLog(null);
      setShowEditFoodModal(false);
      showToast("Refeição atualizada!");
      fetchData();
    } catch (err) { showToast("Erro ao atualizar", "error"); }
  };

  const handleDietUpload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    
    setIsImportingDiet(true);
    showToast("Analisando Dieta (isso pode levar uns segundos)...", "info");
    
    try {
      const isPDF = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
      let fileBase64 = '';
      
      if (isPDF) {
        console.log("[DIET CLIENT] Gerando Base64 para PDF...");
        fileBase64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(f);
        });
      } else {
        console.log("[DIET CLIENT] Comprimindo imagem...");
        fileBase64 = await compressImage(f, 1500, 0.7); 
      }
      
      console.log("[DIET CLIENT] Enviando para processamento (Gemini)...");
      const res = await apiPost('/upload_diet', { 
        fileBase64, 
        isPDF,
        fileName: f.name 
      });
      
      console.log("[DIET CLIENT] Resposta servidor status:", res.status);
      const data = await res.json();
      
      setDietPreview(data.diet_json);
      showToast("Dieta extraída e salva com sucesso!"); 
      console.log("[DIET CLIENT] Sucesso! Sincronizando dashboard...");
      await fetchData(); 
      await fetchProfile();
    } catch(err) { 
      console.error("[DIET CLIENT ERROR]:", err);
      showToast(err.message || "Erro ao processar dieta.", "error"); 
    }
    setIsImportingDiet(false);
    if (dietInputRef.current) dietInputRef.current.value = "";
  };

  // --- Variáveis Computadas Diárias ---
  const todayStr = getToday();
  const todaysFoodLogs = foodLogs.filter(log => log.date === todayStr);
  const todaysMacros = todaysFoodLogs.reduce((acc, curr) => ({ calories: acc.calories + (curr.calories || 0), protein: acc.protein + (curr.protein || 0), carbs: acc.carbs + (curr.carbs || 0), fat: acc.fat + (curr.fat || 0) }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  const targets = { calories: dietPlan?.targetCalories || 2000, protein: dietPlan?.targetProtein || 150, carbs: dietPlan?.targetCarbs || 200, fat: dietPlan?.targetFat || 60 };
  const calProgress = Math.min(100, Math.round((todaysMacros.calories / targets.calories) * 100)) || 0;

  const todaysLogs = logs.filter(log => log.date.startsWith(todayStr));
  const totalSetsToday = todaysLogs.reduce((acc, log) => acc + (Number(log.sets) || 0), 0);
  const thisMonthStr = todayStr.substring(0, 7);
  const logsThisMonth = logs.filter(log => log.date.startsWith(thisMonthStr));
  const uniqueDaysThisMonth = new Set(logsThisMonth.map(log => log.date)).size;
  const caloriesBurned = totalSetsToday * 15;

  const renderHeader = () => {
    if (['dashboard', 'routines', 'diet', 'journey_list', 'progress_tab', 'nutritionist_dashboard', 'feedback_admin'].includes(currentView)) {
      return (
        <div className="bg-slate-950/80 backdrop-blur-3xl sticky top-0 z-40 border-b border-white/5">
          <div className="max-w-md mx-auto pt-8 pb-5 px-6 flex justify-between items-center gap-4">
            <div className="flex-1 overflow-hidden">
                <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 truncate md:text-4xl">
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
            <button 
              onClick={() => setCurrentView('profile')}
              className="w-12 h-12 rounded-2xl border-2 border-emerald-500/30 overflow-hidden bg-slate-900 flex items-center justify-center hover:border-emerald-400 transition-all shadow-[0_0_15px_rgba(16,185,129,0.1)] active:scale-90 shrink-0"
            >
              {userProfile.profile_picture_url ? (
                <img src={`${API_URL}/view_blob?url=${encodeURIComponent(userProfile.profile_picture_url)}&token=${user.token}`} className="w-full h-full object-cover" />
              ) : (
                <User className="text-emerald-400" size={24} />
              )}
            </button>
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

  // --- TELAS BASE ---
  const renderDashboard = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div>
        {patientMode && (
          <button onClick={()=>{setPatientMode(null); setCurrentView('nutritionist_dashboard');}} className="w-full mb-8 bg-amber-500/10 text-amber-500 border border-amber-500/20 rounded-xl py-3 font-black text-sm uppercase flex items-center justify-center gap-2 shadow-inner">
            <ArrowLeft size={16}/> Sair do Painel do Aluno
          </button>
        )}
        <div className="flex justify-between items-center mb-3 px-2">
            <div className="flex items-center gap-2 text-indigo-400">
                <PieChart size={18} /><h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Resumo de Hoje</h2>
            </div>
            <button onClick={() => { showToast('Atualizando...', 'info'); fetchData(); }} className="text-slate-500 hover:text-indigo-400 transition-colors active:rotate-180 duration-500">
                <RefreshCw size={16} />
            </button>
        </div>
        <div className="glass-pane rounded-[2rem] p-7 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="flex justify-between items-end mb-6 relative z-10">
            <div>
              <p className="text-slate-400 text-sm font-semibold mb-1">Calorias Ingeridas</p>
              <div className="flex items-baseline gap-2">
                  <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-orange-400">{todaysMacros.calories}</p>
                  <span className="text-sm font-bold text-slate-500">/ {targets.calories} kcal</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-5 pt-5 border-t border-white/5 relative z-10">
            <div>
              <div className="flex justify-between text-xs font-bold mb-2"><span className="text-blue-400">Prot.</span><span className="text-slate-300">{todaysMacros.protein}g</span></div>
              <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden shadow-inner"><div className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full" style={{ width: `${Math.min(100, (todaysMacros.protein/targets.protein)*100)}%` }}></div></div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-2"><span className="text-amber-400">Carb.</span><span className="text-slate-300">{todaysMacros.carbs}g</span></div>
              <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden shadow-inner"><div className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 rounded-full" style={{ width: `${Math.min(100, (todaysMacros.carbs/targets.carbs)*100)}%` }}></div></div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-2"><span className="text-purple-400">Gord.</span><span className="text-slate-300">{todaysMacros.fat}g</span></div>
              <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden shadow-inner"><div className="h-full bg-gradient-to-r from-purple-600 to-fuchsia-400 rounded-full" style={{ width: `${Math.min(100, (todaysMacros.fat/targets.fat)*100)}%` }}></div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 mb-1 flex items-center gap-1.5"><Activity size={14}/> Balanço Diário (Efeito do Treino)</h2>
        <div className="glass-pane p-6 rounded-[2rem] shadow-xl border border-white/5 relative overflow-hidden group">
          <div className="flex justify-between text-center relative z-10">
            <div><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Ingerido</p><p className="text-2xl font-black text-rose-400">{todaysMacros.calories}</p></div>
            <div className="text-slate-600 font-black mt-4">-</div>
            <div><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Treino</p><p className="text-2xl font-black text-emerald-400">{caloriesBurned}</p></div>
            <div className="text-slate-600 font-black mt-4">=</div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Saldo</p>
              <p className="text-2xl font-black text-white">{todaysMacros.calories - caloriesBurned}</p>
            </div>
          </div>
          <p className="text-[10px] font-medium text-slate-500 text-center mt-6">* Treino: gasto estimado em 15 kcal por série registrada.<br/>🔥 Saldo Controlado: Ótimo para definição/manutenção.</p>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 mb-1">Desempenho</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-pane p-5 rounded-[2rem] border border-indigo-500/20 shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <p className="text-xs font-bold text-indigo-400 flex items-center gap-1 mb-2 relative z-10"><Flame size={14}/> Sequência</p>
            <p className="text-3xl font-black text-white relative z-10">{stats.streak}<span className="text-xs font-semibold text-slate-500 ml-1">dias seguidos</span></p>
          </div>
          <div className="glass-pane p-5 rounded-[2rem] border border-emerald-500/20 shadow-lg relative overflow-hidden">
             <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
             <p className="text-xs font-bold text-emerald-400 flex items-center gap-1 mb-2 relative z-10"><Calendar size={14}/> Este Mês</p>
             <p className="text-3xl font-black text-white relative z-10">{uniqueDaysThisMonth}<span className="text-xs font-semibold text-slate-500 ml-1">treinos completos</span></p>
          </div>
        </div>
      </div>
    </div>
  );
  
  const renderRoutines = () => (
    <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-pane rounded-[2rem] p-6 shadow-xl relative overflow-hidden group border border-indigo-500/10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <h3 className="text-white font-black text-xl mb-4 flex items-center gap-2"><Sparkles className="text-indigo-400" size={24}/> Importador Mágico</h3>
        
        <textarea 
          placeholder="Cole seu treino aqui... (ex: 3x10 Supino Reto, 4x12 Leg Press)" 
          className="w-full bg-slate-950/80 border border-white/10 rounded-2xl p-4 text-white text-sm focus:outline-none focus:border-indigo-500 transition-all resize-none min-h-[120px] mb-4"
          value={routineInputText}
          onChange={(e) => setRoutineInputText(e.target.value)}
        />

        {routineInputFiles.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-4 mb-2 scrollbar-hide">
            {routineInputFiles.map((f, i) => (
              <div key={i} className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-white/20">
                <img src={URL.createObjectURL(f)} className="w-full h-full object-cover" />
                <button onClick={() => setRoutineInputFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"><X size={10}/></button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input type="file" accept="image/*" multiple className="hidden" ref={fileInputRef} onChange={(e) => setRoutineInputFiles(Array.from(e.target.files))} />
          <button onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-300 p-4 rounded-xl transition-all active:scale-95 border border-white/5 text-sm font-bold">
             <Camera size={20} className={routineInputFiles.length > 0 ? "text-indigo-400" : ""} />
             Fotos
          </button>
          <button 
            onClick={handleImportRoutine} 
            disabled={isImportingDiet || (!routineInputText.trim() && routineInputFiles.length === 0)}
            className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black py-4 rounded-xl active:scale-95 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] disabled:opacity-50 tracking-wide flex items-center justify-center gap-2"
          >
            {isImportingDiet ? <Loader2 className="animate-spin" size={20}/> : <><Zap size={20}/> Importar Treino</>}
          </button>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-2"><LayoutDashboard size={14} className="inline mr-1 text-indigo-500" /> Suas Fichas Salvas</h2>
        {routines.map(routine => (
          <div key={routine.id} className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide rounded-[2rem]">
            <div className="w-full shrink-0 snap-start">
              <button onClick={() => { setSelectedRoutine(routine); setCurrentView('workout_day'); }} className="w-full glass-pane p-5 flex items-center justify-between transition-all duration-300 active:scale-[0.98] border border-white/5 hover:border-indigo-500/40 group">
                <div className="flex-1 text-left">
                  <h3 className="text-xl font-black text-white mb-0.5 tracking-wide">{routine.name}</h3>
                  <span className="text-xs font-bold text-indigo-400/80 uppercase tracking-widest">{routine.focus}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ChevronRight size={20} className="text-slate-500 group-hover:text-indigo-400 transition-colors" />
                </div>
              </button>
            </div>
            <div className="w-[80px] shrink-0 snap-end flex items-center justify-center bg-red-500/10 border-y border-r border-red-500/20">
              <button onClick={(e) => { e.stopPropagation(); deleteRoutine(routine.id, e); }} className="p-4 text-red-500 hover:scale-110 active:scale-95 transition-all">
                <Trash2 size={24} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderWorkoutDay = () => (
    <div className="space-y-4 pb-10 animate-in slide-in-from-right-8 duration-500">
      {selectedRoutine?.exercises?.map((exercise, idx) => {
        const isDoneToday = logs.some(log => log.exerciseId === exercise.id && log.date.includes(getToday()));
        return (
          <button key={exercise.id} onClick={() => { setSelectedExercise(exercise); setNewLog({ weight: '', sets: exercise.defaultSets, reps: exercise.defaultReps }); setCurrentView('exercise_detail'); }} className="w-full group relative overflow-hidden glass-pane p-5 rounded-[2rem] flex items-center gap-5 text-left transition-all active:scale-[0.98] border border-white/5 hover:border-indigo-500/30">
            <div className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center font-black text-lg transition-colors shadow-inner relative z-10 ${isDoneToday ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 text-emerald-950' : 'bg-slate-800/80 border border-white/5 text-white group-hover:bg-slate-700'}`}>
              <span className="drop-shadow-sm">{idx + 1}</span>
            </div>
            <div className="flex-1 relative z-10">
              <h4 className={`font-bold text-lg mb-0.5 ${isDoneToday ? 'text-slate-300' : 'text-white'} group-hover:text-indigo-300 transition-colors`}>{exercise.name}</h4>
              <p className="text-xs font-semibold text-slate-500">{exercise.defaultSets} Séries • {exercise.repsString || exercise.defaultReps} Reps</p>
            </div>
            <div className="relative z-10">
              {isDoneToday ? <CheckCircle2 className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" size={24} /> : <Play className="text-indigo-500/50 group-hover:text-indigo-400 transition-colors" size={24} />}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderExerciseDetail = () => {
    if (!selectedExercise) return null;
    const exerciseLogs = logs.filter(log => log.exerciseId === selectedExercise.id);
    const pr = exerciseLogs.reduce((max, log) => log.weight > max ? log.weight : max, 0);

    return (
      <div className="space-y-8 pb-10 animate-in slide-in-from-bottom-8 duration-500">
        <div className="aspect-video w-full rounded-[2rem] shadow-2xl relative">
          <MediaViewer src={findGifForExercise(selectedExercise.name, exerciseGifs)} alt={selectedExercise.name} />
          {pr > 0 && (
            <div className="absolute top-4 right-4 bg-yellow-500/20 backdrop-blur-md border border-yellow-500/50 text-yellow-300 px-4 py-2 rounded-2xl font-black flex items-center gap-2 shadow-2xl animate-in zoom-in">
              <Award size={18} className="text-yellow-400" /> PR: {pr}kg
            </div>
          )}
        </div>

        <div className="glass-pane p-7 rounded-[2rem] shadow-xl border border-indigo-500/20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent"></div>
          <form onSubmit={handleSaveLog} className="relative z-10 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-[10px] text-indigo-300 block text-center uppercase font-black tracking-widest mb-2">Carga</label>
                <div className="relative">
                  <input type="number" value={newLog.weight} onChange={(e) => setNewLog({ ...newLog, weight: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-500 rounded-2xl py-3 px-2 text-white text-center font-black text-xl outline-none shadow-inner transition-colors" placeholder="0" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">kg</span>
                </div>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block text-center uppercase font-black tracking-widest mb-2">Séries</label>
                <input type="number" value={newLog.sets} onChange={(e) => setNewLog({ ...newLog, sets: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-500 rounded-2xl py-3 text-white text-center font-black text-xl outline-none shadow-inner transition-colors" />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block text-center uppercase font-black tracking-widest mb-2">Reps</label>
                <input type="number" value={newLog.reps} onChange={(e) => setNewLog({ ...newLog, reps: e.target.value })} className="w-full bg-slate-950/80 border border-white/10 focus:border-indigo-500 rounded-2xl py-3 text-white text-center font-black text-xl outline-none shadow-inner transition-colors" />
              </div>
            </div>
            <button type="submit" disabled={!newLog.weight} className="w-full bg-indigo-500 hover:bg-indigo-400 text-white py-4 rounded-xl font-black uppercase tracking-widest text-sm transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] active:scale-95 disabled:opacity-30 disabled:shadow-none flex items-center justify-center gap-2">
              <Save size={18} /> Salvar Série
            </button>
          </form>
        </div>

        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-2 flex items-center gap-2"><History size={14} className="text-indigo-400" /> Histórico deste Exercício</h3>
          {exerciseLogs.map(log => (
            <div key={log.id} className="glass-pane p-5 rounded-2xl border border-white/5 flex items-center justify-between">
              <div>
                <p className="text-white font-black text-2xl drop-shadow-md">{log.weight} <span className="text-sm font-semibold text-slate-400 tracking-normal">kg</span></p>
                <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mt-1">{new Date(log.date).toLocaleDateString()} • {log.sets}x{log.reps}</p>
              </div>
              <CheckCircle2 className="text-indigo-400/50" size={32} />
            </div>
          ))}
          {exerciseLogs.length === 0 && <p className="text-center text-slate-600 text-sm font-medium py-4">Nenhum registro ainda</p>}
        </div>
      </div>
    );
  };

  const renderDiet = () => {
    // Usamos o estado global dietPlan preenchido pelo fetchData

    return (
      <div className="space-y-6 pb-20">
        {/* HEADER DA SEÇÃO COM BOTÃO DE UPLOAD OTIMIZADO */}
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
             {userProfile.diet_pdf_url && (
                <button 
                  onClick={() => window.open(`${API_URL}/view_blob?url=${encodeURIComponent(userProfile.diet_pdf_url)}&token=${user.token}`, '_blank')}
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

        {/* Preview do que a IA acabou de extrair (Mantido para confirmação do usuário) */}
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
          <p className="text-[10px] text-slate-500 px-2 italic">Arraste para o lado para editar ou excluir</p>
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

  // --- TELA DA JORNADA MÚLTIPLA ---
  const renderJourneyList = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* ADD NEW GOAL BUTTON */}
      <button onClick={() => { setInputDate(getTodayString()); setShowAddJourneyModal(true); }} className="w-full relative overflow-hidden group glass-pane rounded-[2rem] p-6 border-dashed border-2 border-emerald-500/30 hover:border-emerald-500 hover:bg-emerald-500/5 transition-all shadow-[0_0_15px_rgba(16,185,129,0.05)] active:scale-95 text-center flex flex-col items-center justify-center">
        <div className="bg-emerald-500/20 p-4 rounded-full text-emerald-400 mb-3 group-hover:scale-110 transition-transform"><Plus size={32} /></div>
        <h3 className="font-black text-white text-xl">Criar Nova Meta</h3>
        <p className="text-sm text-slate-400 font-medium mt-1">Ex: Sem Álcool, Sem Doces, Foco 100%</p>
      </button>

      {/* METAS LIST */}
      {journeys.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-2"><Target size={14} className="inline mr-1 text-emerald-500" /> Metas Ativas</h2>
          {journeys.map((journey) => {
            const days = calculateDaysSober(journey.startDate, now);
            return (
              <div key={journey.id} className="relative group">
                <button onClick={() => { setSelectedJourney(journey); setCurrentView('journey_detail'); }} className="w-full glass-pane p-5 rounded-[2rem] flex items-center justify-between transition-all duration-300 active:scale-[0.98] border border-white/5 hover:border-emerald-500/40 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)] group">
                  <div className="flex items-center gap-5 text-left">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-teal-500/20 flex flex-col items-center justify-center border border-emerald-500/20 group-hover:scale-110 transition-transform shadow-inner">
                       <span className="text-emerald-400 text-2xl font-black leading-none drop-shadow-md">{days}</span>
                       <span className="text-[9px] uppercase font-bold text-emerald-400/70 tracking-widest">Dias</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-white mb-1 tracking-wide">{journey.name}</h3>
                      <p className="text-xs font-bold text-slate-400">Iniciado em {new Date(journey.startDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </button>
                <button onClick={(e) => handleDeleteJourney(journey.id, e)} className="absolute top-1/2 right-4 -translate-y-1/2 p-3.5 text-slate-500 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 bg-slate-950/80 backdrop-blur-md rounded-2xl hover:scale-110 active:scale-95 shadow-xl border border-white/5"><Trash2 size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderJourneyDetail = () => {
    if (!selectedJourney) return null;
    const daysSober = calculateDaysSober(selectedJourney.startDate, now);
    
    return (
      <div className="space-y-6 animate-in slide-in-from-right-8 duration-500 pb-10">
        {/* CARD PRINCIPAL */}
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

        {/* DIÁRIO DA META ESPECÍFICA */}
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

  const renderProgressTab = () => (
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
                    ? `${API_URL}/view_blob?url=${encodeURIComponent(url)}&token=${user.token}` 
                    : url;
                 return <img key={i} src={displayUrl} className="w-full aspect-[3/4] object-cover snap-center flex-shrink-0" />;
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

  const renderNutritionistDashboard = () => (
    <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-pane rounded-[2rem] p-8 text-center shadow-xl relative group border border-emerald-500/20">
        <Target className="mx-auto text-emerald-400 mb-4" size={40} />
        <h3 className="text-white font-black text-xl mb-2">Adicionar Aluno</h3>
        <p className="text-slate-400 text-sm mb-6 max-w-[200px] mx-auto leading-relaxed">Vincule um paciente pelo email dele.</p>
        <button onClick={() => setCurrentView('add_patient')} className="w-full bg-emerald-500 text-emerald-950 font-black py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-[1.02]">Vincular Aluno</button>
      </div>

      <div className="space-y-4 pt-4">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2 mb-2">Meus Pacientes</h2>
        {patients.map(p => (
           <button key={p.id} onClick={async () => { setPatientMode(p); setCurrentView('dashboard'); setTimeout(()=>fetchData(), 100); }} className="w-full glass-pane p-5 rounded-[2rem] flex items-center justify-between border border-white/5 hover:border-emerald-500/50">
             <div className="text-left">
               <h3 className="text-xl font-black text-white">{p.name}</h3>
               <p className="text-xs text-slate-400 mt-1">{p.id}</p>
             </div>
             <ChevronRight className="text-emerald-400" />
           </button>
        ))}
      </div>
    </div>
  );

  const [addPatientEmail, setAddPatientEmail] = useState('');
  const renderAddPatient = () => (
    <div className="space-y-6 pb-10 animate-in slide-in-from-right-8 duration-500 pt-8">
      <div className="glass-pane p-6 rounded-[2rem]">
         <label className="text-xs text-slate-400 uppercase font-black tracking-widest mb-2 block">Email do Aluno</label>
         <input type="email" value={addPatientEmail} onChange={e=>setAddPatientEmail(e.target.value)} className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 px-4 text-white outline-none focus:border-emerald-500 mb-4" placeholder="aluno@email.com"/>
         <button onClick={async ()=>{ try{ await apiPost('/patients', { patient_email: addPatientEmail}); showToast('Aluno vinculado!'); setCurrentView('nutritionist_dashboard'); fetchData(); }catch(e){showToast('Erro','error')} }} className="w-full bg-emerald-500 text-slate-950 font-black py-4 rounded-xl">Vincular Agora</button>
      </div>
    </div>
  );

  const renderProfile = () => {
    return (
      <div className="space-y-6 pb-20 animate-in slide-in-from-right-8 duration-500">
        {/* AVATAR UPLOAD */}
        <div className="flex flex-col items-center gap-4 py-6">
          <div className="relative group">
            <div className="w-32 h-32 rounded-[2.5rem] border-4 border-emerald-500/20 overflow-hidden bg-slate-900 shadow-2xl relative">
              {userProfile.profile_picture_url ? (
                <img src={`${API_URL}/view_blob?url=${encodeURIComponent(userProfile.profile_picture_url)}&token=${user.token}`} className="w-full h-full object-cover" />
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
            <h3 className="text-white font-black text-xl">{userProfile.name}</h3>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{userProfile.role === 'nutritionist' ? 'Nutricionista' : 'Atleta'}</p>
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
              onClick={() => handleUpdateProfile({ name: editName, phone: editPhone })}
              disabled={isUpdatingProfile || (editName === userProfile.name && editPhone === userProfile.phone)}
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
      </div>
    );
  };

  const renderEditFoodModal = () => {
    if (!showEditFoodModal || !editingFoodLog) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
        <div className="w-full max-w-md bg-slate-900 rounded-[2.5rem] border border-white/10 p-8 shadow-2xl animate-in zoom-in-95 duration-300">
          <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
            <Edit2 size={24} className="text-indigo-400" /> Editar Refeição
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Descrição</label>
              <input 
                value={editingFoodLog.summary} 
                onChange={e => setEditingFoodLog({...editingFoodLog, summary: e.target.value})}
                className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-white text-sm outline-none focus:border-indigo-500 transition-all"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Calorias (kcal)</label>
                  <input type="number" value={editingFoodLog.calories} onChange={e => setEditingFoodLog({...editingFoodLog, calories: e.target.value})} className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-white text-sm outline-none focus:border-indigo-500 transition-all" />
               </div>
               <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Proteína (g)</label>
                  <input type="number" value={editingFoodLog.protein} onChange={e => setEditingFoodLog({...editingFoodLog, protein: e.target.value})} className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-white text-sm outline-none focus:border-indigo-500 transition-all" />
               </div>
               <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Carboidratos (g)</label>
                  <input type="number" value={editingFoodLog.carbs} onChange={e => setEditingFoodLog({...editingFoodLog, carbs: e.target.value})} className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-white text-sm outline-none focus:border-indigo-500 transition-all" />
               </div>
               <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Gorduras (g)</label>
                  <input type="number" value={editingFoodLog.fat} onChange={e => setEditingFoodLog({...editingFoodLog, fat: e.target.value})} className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-white text-sm outline-none focus:border-indigo-500 transition-all" />
               </div>
            </div>
          </div>
          <div className="flex gap-3 mt-8">
            <button onClick={() => setShowEditFoodModal(false)} className="flex-1 bg-slate-800 text-slate-400 font-bold py-4 rounded-xl active:scale-95 transition-all">Cancelar</button>
            <button onClick={handleUpdateFoodLog} className="flex-1 bg-indigo-600 text-white font-black py-4 rounded-xl shadow-lg active:scale-95 transition-all">Salvar</button>
          </div>
        </div>
      </div>
    );
  };

  const fetchAdminFeedbacks = async () => {
    setIsLoadingAdminFeedbacks(true);
    try {
      const res = await fetch(`${API_URL}/admin/feedbacks`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAdminFeedbacks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingAdminFeedbacks(false);
    }
  };

  const handleUpdateFeedbackStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/admin/feedbacks/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setAdminFeedbacks(prev => prev.map(f => f.id === id ? { ...f, status } : f));
        setToast({ show: true, message: "Status atualizado", type: 'success' });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendFeedback = async () => {
    if (!feedbackMessage.trim()) return;
    setIsSendingFeedback(true);
    try {
      const feedback = {
        id: crypto.randomUUID(),
        type: feedbackType,
        message: feedbackMessage,
        created_at: Date.now()
      };
      const res = await fetch(`${API_URL}/feedbacks`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(feedback)
      });
      if (res.ok) {
        setToast({ show: true, message: "Feedback enviado com sucesso!", type: 'success' });
        setShowFeedbackModal(false);
        setFeedbackMessage('');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSendingFeedback(false);
    }
  };

  const renderFeedbackModal = () => {
    if (!showFeedbackModal) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
        <div className="glass-pane rounded-3xl border border-white/10 w-full max-w-sm p-7 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
          <h3 className="text-2xl font-black text-white mb-2">Feedback</h3>
          <p className="text-slate-400 text-sm mb-6 font-medium">Relate um erro ou sugira uma melhoria.</p>
          
          <div className="flex gap-2 mb-4 p-1 bg-white/5 rounded-xl border border-white/5">
            <button 
              onClick={() => setFeedbackType('Melhoria')}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${feedbackType === 'Melhoria' ? 'bg-indigo-600 text-white' : 'text-slate-500'}`}
            >
              Melhoria
            </button>
            <button 
              onClick={() => setFeedbackType('Erro')}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${feedbackType === 'Erro' ? 'bg-rose-600 text-white' : 'text-slate-500'}`}
            >
              Erro
            </button>
          </div>

          <textarea 
            value={feedbackMessage}
            onChange={(e) => setFeedbackMessage(e.target.value)}
            placeholder="Descreva aqui..."
            className="w-full bg-slate-950/80 p-4 rounded-xl border border-white/10 text-white font-medium focus:border-indigo-500 outline-none h-32 resize-none mb-6 shadow-inner"
          />

          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setShowFeedbackModal(false)} className="py-4 rounded-xl font-bold bg-white/5 text-slate-300">Voltar</button>
            <button 
              onClick={handleSendFeedback} 
              disabled={isSendingFeedback || !feedbackMessage.trim()}
              className="py-4 rounded-xl font-black bg-indigo-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] disabled:opacity-30"
            >
              {isSendingFeedback ? <Loader2 className="animate-spin mx-auto" size={20}/> : 'Enviar'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderFeedbackAdmin = () => {
    return (
      <div className="space-y-6 pb-24 h-full overflow-y-auto">
        <div className="flex justify-between items-center px-4 pt-6">
          <h2 className="text-3xl font-black text-white flex items-center gap-3">
            <MessageSquare className="text-indigo-400" size={32} /> Admin
          </h2>
          <button onClick={fetchAdminFeedbacks} className="p-3 bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all shadow-lg border border-white/10">
            <RefreshCw size={20} className={isLoadingAdminFeedbacks ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="px-4 space-y-4">
          {adminFeedbacks.length === 0 && !isLoadingAdminFeedbacks && (
            <div className="text-center py-20 text-slate-500 font-medium">Nenhum feedback recebido ainda.</div>
          )}
          {adminFeedbacks.map(f => (
            <div key={f.id} className="bg-white/5 border border-white/10 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
               <div className="flex justify-between items-start mb-4">
                 <div className="flex-1">
                    <span className={`text-[10px] font-black uppercase tracking-tighter px-2.5 py-1 rounded-full ${f.type === 'Erro' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/20' : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/20'}`}>
                      {f.type}
                    </span>
                    <h4 className="text-white font-bold mt-2 text-lg truncate w-full">{f.user_name}</h4>
                    <span className="text-slate-500 text-[10px] font-medium">{new Date(Number(f.created_at)).toLocaleString()}</span>
                 </div>
                 <select 
                   value={f.status} 
                   onChange={(e) => handleUpdateFeedbackStatus(f.id, e.target.value)}
                   className="bg-slate-900 border border-white/10 rounded-xl px-2 py-1.5 text-[10px] font-black text-slate-300 outline-none ml-2"
                 >
                    <option value="pending">Pendente</option>
                    <option value="solved">Resolvido</option>
                    <option value="archived">Arquivado</option>
                 </select>
               </div>
               <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap pt-2 border-t border-white/5">{f.message}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderFeedbackButton = () => {
    return (
      <button 
        onClick={() => setShowFeedbackModal(true)}
        className="fixed bottom-24 right-5 z-[50] bg-indigo-600/80 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-white/20 hover:scale-110 active:scale-95 transition-all animate-in slide-in-from-right-10 duration-700"
        title="Enviar Feedback"
      >
        <MessageSquare size={24} />
      </button>
    );
  };

  if (loading) return <div className="h-[100dvh] w-full bg-slate-950 flex items-center justify-center"><Loader2 className="w-12 h-12 animate-spin text-emerald-500 drop-shadow-xl" /></div>;
  if (!user || (!user.token && !localStorage.getItem('@treino-dieta-token'))) return <LoginScreen onLogin={u => setUser(u)} />;

  return (
    <div className="h-[100dvh] w-full bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 flex flex-col overflow-hidden">
      {toast.show && <Toast message={toast.message} type={toast.type} onClose={() => setToast({...toast, show: false})} />}
      {renderEditFoodModal()}
      {renderFeedbackModal()}
      {renderFeedbackButton()}
      
      {renderHeader()}

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-6 pb-32 custom-scrollbar">
        <div className="max-w-md mx-auto relative">
          {currentView === 'nutritionist_dashboard' && renderNutritionistDashboard()}
          {currentView === 'add_patient' && renderAddPatient()}
          {currentView === 'progress_tab' && renderProgressTab()}
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'routines' && renderRoutines()}
          {currentView === 'workout_day' && renderWorkoutDay()}
          {currentView === 'exercise_detail' && renderExerciseDetail()}
          {currentView === 'diet' && renderDiet()}
          {currentView === 'journey_list' && renderJourneyList()}
          {currentView === 'journey_detail' && renderJourneyDetail()}
          {currentView === 'profile' && renderProfile()}
          {currentView === 'feedback_admin' && renderFeedbackAdmin()}
        </div>
      </div>

      {user?.role !== 'nutritionist' && ['dashboard', 'routines', 'diet', 'journey_list', 'progress_tab', 'feedback_admin'].includes(currentView) && (
        <div className="absolute bottom-0 left-0 right-0 bg-slate-950/80 backdrop-blur-2xl border-t border-white/5 pb-safe pt-2 px-2 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] z-50">
          <div className="max-w-md mx-auto flex justify-between gap-1 overflow-x-auto custom-scrollbar">
              <button onClick={() => setCurrentView('dashboard')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'dashboard' ? 'text-indigo-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
                <LayoutDashboard size={22} strokeWidth={currentView === 'dashboard' ? 3 : 2} /> 
                <span className="text-[9px] font-black uppercase tracking-widest">Visão Geral</span>
              </button>
              <button onClick={() => setCurrentView('routines')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'routines' ? 'text-indigo-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
                <Dumbbell size={22} strokeWidth={currentView==='routines' ? 3 : 2} /> 
                <span className="text-[9px] font-black uppercase tracking-widest">Treinos</span>
              </button>
              <button onClick={() => setCurrentView('diet')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'diet' ? 'text-rose-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
                <Apple size={22} strokeWidth={currentView === 'diet' ? 3 : 2} /> 
                <span className="text-[9px] font-black uppercase tracking-widest">Nutrição</span>
              </button>
              <button onClick={() => setCurrentView('journey_list')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'journey_list' ? 'text-emerald-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
                <Heart size={22} strokeWidth={currentView === 'journey_list' ? 3 : 2} /> 
                <span className="text-[9px] font-black uppercase tracking-widest">As Metas</span>
              </button>
              <button onClick={() => setCurrentView('progress_tab')} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'progress_tab' ? 'text-indigo-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
                <Camera size={22} strokeWidth={currentView === 'progress_tab' ? 3 : 2} /> 
                <span className="text-[9px] font-black uppercase tracking-widest">Evolução</span>
              </button>
              {userProfile.role === 'dev' && (
                <button onClick={() => { setCurrentView('feedback_admin'); fetchAdminFeedbacks(); }} className={`flex-1 flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl transition-all duration-300 ${currentView === 'feedback_admin' ? 'text-amber-400 bg-white/5 shadow-inner' : 'text-slate-500 hover:text-slate-300'}`}>
                  <MessageSquare size={22} strokeWidth={currentView === 'feedback_admin' ? 3 : 2} /> 
                  <span className="text-[9px] font-black uppercase tracking-widest">Admin</span>
                </button>
              )}
          </div>
        </div>
      )}

      {/* --- ADD NEW JOURNEY MODAL --- */}
      {showAddJourneyModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-pane rounded-3xl border border-white/10 w-full max-w-sm p-7 shadow-2xl">
            <h3 className="text-2xl font-black text-white mb-2">Qual seu novo objetivo?</h3>
            <p className="text-slate-400 text-sm mb-6 font-medium leading-relaxed">Defina a meta e o dia em que você decidiu virar essa chave.</p>
            
            <div className="space-y-4 mb-8">
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 block">O que evitar ou focar?</label>
                <input type="text" value={newJourneyName} onChange={(e) => setNewJourneyName(e.target.value)} placeholder="Ex: Sem Açúcar, Ler 10 pág" className="w-full bg-slate-950/80 px-4 py-4 rounded-xl border border-white/10 text-white font-bold focus:border-emerald-500 outline-none shadow-inner" />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Dia do Início (Marco Zero)</label>
                <input type="date" value={inputDate} onChange={(e) => setInputDate(e.target.value)} max={getTodayString()} className="w-full bg-slate-950/80 px-4 py-4 rounded-xl border border-white/10 text-white font-bold focus:border-emerald-500 outline-none shadow-inner" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setShowAddJourneyModal(false)} className="py-4 rounded-xl font-bold bg-white/5 text-slate-300 active:scale-95">Voltar</button>
              <button onClick={handleAddJourney} disabled={!newJourneyName.trim()} className="py-4 rounded-xl font-black bg-emerald-500 text-emerald-950 active:scale-95 disabled:opacity-30 shadow-[0_0_20px_rgba(16,185,129,0.3)]">Criar Meta</button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT START DATE MODAL --- */}
      {showEditDateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-pane rounded-3xl border border-white/10 w-full max-w-sm p-7 shadow-2xl">
            <h3 className="text-2xl font-black text-white mb-2">Corrigir Início</h3>
            <p className="text-slate-400 text-sm mb-6 font-medium">Ajuste o seu primeiro dia de foco total.</p>
            <input type="date" value={inputDate} onChange={(e) => setInputDate(e.target.value)} max={getTodayString()} className="w-full bg-slate-950/80 px-4 py-4 rounded-xl border border-white/10 text-white font-bold focus:border-emerald-500 outline-none mb-6 shadow-inner" />
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setShowEditDateModal(false)} className="py-4 rounded-xl font-bold bg-white/5 text-slate-300">Cancelar</button>
              <button onClick={handleEditStartDate} className="py-4 rounded-xl font-black bg-emerald-500 text-emerald-950">Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {/* --- RESET MODAL --- */}
      {showResetModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-pane border border-red-500/30 rounded-3xl w-full max-w-sm p-7 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl"></div>
            <div className="flex items-center gap-3 mb-5 text-red-500"><AlertTriangle size={28} /> <h3 className="text-2xl font-black">Recomeçar...</h3></div>
            <p className="text-slate-300 text-sm mb-8 font-medium leading-relaxed">Tropeçar faz parte da jornada. Vamos <strong className="text-white">zerar sua contagem</strong> para hoje. Suas anotações antigas serão mantidas para registrar sua evolução ao longo do tempo.</p>
            <div className="grid grid-cols-2 gap-3 relative z-10">
              <button onClick={() => setShowResetModal(false)} className="py-4 rounded-xl font-bold bg-white/5 text-slate-300">Voltar Atrás</button>
              <button onClick={handleConfirmReset} className="py-4 rounded-xl font-black bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]">Zerar Contagem</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
