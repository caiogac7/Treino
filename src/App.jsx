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
import { exerciseDatabase, MOTIVATIONAL_QUOTES } from './constants';
import { 
  getToday, getYesterday, getTodayString, getTimestampFromDateString, 
  calculateDaysSober, findGifForExercise, compressImage 
} from './utils/helpers';
import Toast from './components/ui/Toast';
import MediaViewer from './components/ui/MediaViewer';
import TopNav from './components/layout/TopNav';
import BottomNav from './components/layout/BottomNav';
import Dashboard from './screens/Dashboard';
import Routines from './screens/Routines';
import WorkoutDay from './screens/WorkoutDay';
import ExerciseDetail from './screens/ExerciseDetail';
import Diet from './screens/Diet';
import JourneyList from './screens/JourneyList';
import JourneyDetail from './screens/JourneyDetail';
import Progress from './screens/Progress';
import Profile from './screens/Profile';
import NutritionistDashboard from './screens/NutritionistDashboard';
import AddPatient from './screens/AddPatient';
import FeedbackAdmin from './screens/FeedbackAdmin';
import VerifyEmail from './screens/VerifyEmail';
import PrivacyPolicy from './screens/PrivacyPolicy';
import ForgotPassword from './screens/ForgotPassword';
import ResetPassword from './screens/ResetPassword';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Helpers Globais removidos (movidos para src/utils/helpers.js)

// --- UI Components removidos (movidos para src/components/ui) ---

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
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [newPass, setNewPass] = useState('');

  // Sync profile states when userProfile changes
  useEffect(() => {
    if (userProfile.name) setEditName(userProfile.name);
    if (userProfile.email) setEditEmail(userProfile.email);
    if (userProfile.phone) setEditPhone(userProfile.phone);
  }, [userProfile]);

  const showToast = (message, type = 'success') => setToast({ show: true, message, type });

  const handleResendVerification = async () => {
    try {
      await apiPost('/resend-verification', {});
      showToast("E-mail de verificação reenviado!", "success");
    } catch (e) {
      showToast("Erro ao reenviar: " + e.message, "error");
    }
  };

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
      // Sincroniza localmente se o servidor diz que já aceitou
      if (data.has_accepted_terms) {
        localStorage.setItem('@treino-dieta-terms-accepted', 'true');
        if (user) setUser(prev => ({ ...prev, has_accepted_terms: true }));
      }
    } catch(err) { console.error("Erro ao buscar perfil:", err); }
  };

  useEffect(() => {
    const tk = localStorage.getItem('@treino-dieta-token');
    const rol = localStorage.getItem('@treino-dieta-role');
    
    // Verifica URL em busca do token de validação de email ou redefinição
    const urlParams = new URLSearchParams(window.location.search);
    const verifyToken = urlParams.get('token');
    
    const resetToken = urlParams.get('reset_token');
    if (resetToken) {
      setCurrentView('reset_password');
      setLoading(false); // Força exibição imediata
      return; // Interrompe carregamento de dados normais
    }

    if (verifyToken) {
      setCurrentView('verify_email');
      setLoading(false);
      return;
    }

    if (tk) {
      // Aqui usamos apenas token/role porque no refresh has_accepted_terms vem no fetchProfile.
      setUser({ token: tk, role: rol, has_accepted_terms: localStorage.getItem('@treino-dieta-terms-accepted') === 'true' });
      if (rol === 'nutritionist' && !verifyToken) setCurrentView('nutritionist_dashboard');
      fetchData().finally(() => {
        setLoading(false);
        fetchProfile();
      });
    } else {
      setLoading(false);
    }
  }, [user?.token]);
  
  // --- BUSCAR GIF DE EXERCÍCIO (INTEGRAÇÃO GYMO) ---
  useEffect(() => {
    const exercisesToFetch = [];
    if (selectedExercise && !exerciseGifs[selectedExercise.name]) {
      exercisesToFetch.push(selectedExercise.name);
    }
    if (selectedRoutine && selectedRoutine.exercises) {
      selectedRoutine.exercises.forEach(ex => {
        if (!exerciseGifs[ex.name]) exercisesToFetch.push(ex.name);
      });
    }

    if (exercisesToFetch.length > 0) {
      const fetchGifs = async () => {
        for (const name of [...new Set(exercisesToFetch)]) {
          try {
            const res = await fetch(`${API_URL}/exercise_image/${encodeURIComponent(name)}`, {
              headers: apiHeaders()
            });
            if (res.ok) {
              const data = await res.json();
              if (data.gifUrl) {
                setExerciseGifs(prev => ({ ...prev, [name]: data.gifUrl }));
              }
            }
          } catch (e) {
            console.error(`Erro ao buscar GIF para ${name}:`, e);
          }
        }
      };
      fetchGifs();
    }
  }, [selectedExercise, selectedRoutine]);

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
      
      // Limpeza manual imediata do estado para garantir UI limpa
      setRoutines([]);
      setLogs([]);
      setFoodLogs([]);
      setJourneys([]);
      setProgressSnapshots([]);
      setDietPlan(null);
      setPatientMode(null);
      
      fetchData();
      setCurrentView('dashboard');
    } catch (err) { 
      console.error(err);
      showToast("Erro ao resetar", "error"); 
    }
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
  // compressImage removido (movido para src/utils/helpers.js)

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

  // --- Header e Navegação movidos para src/components/layout ---

  // --- TELAS BASE ---
  // --- Dashboard movido para src/screens/Dashboard.jsx ---
  // --- Telas de Treino movidas para src/screens/ ---

  // --- Telas de Perfil, Admin e Nutricionista movidas para src/screens/ ---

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

  const renderFeedbackButton = () => {
    return (
      <button 
        onClick={() => setShowFeedbackModal(true)}
        className="fixed right-0 top-[40%] z-[60] bg-indigo-600/20 backdrop-blur-md text-indigo-400 py-4 pl-3 pr-2 rounded-l-2xl shadow-xl border-l border-t border-b border-indigo-500/30 hover:pl-5 transition-all active:scale-95 group flex items-center justify-center"
        title="Enviar Feedback"
      >
        <MessageSquare size={20} className="group-hover:scale-110 transition-transform" />
      </button>
    );
  };  if (loading) return (
    <div className="h-[100dvh] w-full bg-slate-950 flex flex-col items-center justify-center gap-6">
      <div className="w-24 h-24 rounded-[2rem] bg-slate-900 border border-white/10 p-1 animate-pulse shadow-2xl relative overflow-hidden">
        <img src="/favicon.ico" className="w-full h-full object-cover" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-xl font-black text-white tracking-widest uppercase opacity-50">Treino & Dieta</h2>
        <Loader2 className="w-6 h-6 animate-spin text-emerald-500/50" />
      </div>
    </div>
  );
  if (!user || (!user.token && !localStorage.getItem('@treino-dieta-token'))) {
      if (currentView === 'forgot_password') {
          return <ForgotPassword onBack={() => setCurrentView('login')} apiPost={apiPost} />;
      }
      if (currentView === 'reset_password') {
          return <ResetPassword apiPost={apiPost} setCurrentView={setCurrentView} />;
      }
      return (
          <LoginScreen 
            onLogin={u => {
                setUser(u);
                if (u.has_accepted_terms === false) {
                    localStorage.setItem('@treino-dieta-terms-accepted', 'false');
                    setCurrentView('privacy_policy');
                } else {
                    localStorage.setItem('@treino-dieta-terms-accepted', 'true');
                }
            }} 
            onForgotPassword={() => setCurrentView('forgot_password')}
          />
      );
  }

  // Interceptador para Forçar Tela de Termos LGPD (Legados ou Sem Aceite)
  // Checamos userProfile tbm pra suportar reload (onde o initial state vem de localStorage ou profile fetch)
  // Só mostramos interceptores se o user estiver logado (evita conflito com Reset Password)
  const isPendingTerms = user && (user.has_accepted_terms === false) && (userProfile?.has_accepted_terms !== true);
  
  if (user && isPendingTerms && currentView !== 'reset_password' && currentView !== 'forgot_password') {
    return <PrivacyPolicy isReviewing={true} onBack={() => {}} apiPost={apiPost} setCurrentView={setCurrentView} user={user} setUser={setUser} userProfile={userProfile} setUserProfile={setUserProfile} />;
  }

  return (
    <div className="h-[100dvh] w-full bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30 flex flex-col overflow-hidden">
      {toast.show && <Toast message={toast.message} type={toast.type} onClose={() => setToast({...toast, show: false})} />}
      {renderEditFoodModal()}
      {renderFeedbackModal()}
      {renderFeedbackButton()}
      
      <TopNav 
        currentView={currentView}
        setCurrentView={setCurrentView}
        user={user}
        userProfile={userProfile}
        patientMode={patientMode}
        selectedRoutine={selectedRoutine}
        selectedJourney={selectedJourney}
        selectedExercise={selectedExercise}
        showToast={showToast}
        fetchData={fetchData}
        API_URL={API_URL}
      />

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 pt-6 pb-32 custom-scrollbar">
        <div className="max-w-md mx-auto relative">
          
          {userProfile && userProfile.is_verified === false && currentView !== 'verify_email' && (
            <div className="mb-6 bg-orange-500/20 border border-orange-500/50 rounded-2xl p-4 flex flex-col gap-3 shadow-lg animate-in fade-in slide-in-from-top-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="text-orange-500 shrink-0 mt-0.5" size={20} />
                <p className="text-sm text-orange-200 font-medium leading-relaxed">
                  Sua conta ainda não foi verificada. Algumas funções podem estar bloqueadas.
                </p>
              </div>
              <button 
                onClick={handleResendVerification}
                className="bg-orange-500 hover:bg-orange-400 text-slate-950 font-black text-xs uppercase tracking-widest py-2 px-4 rounded-xl self-end transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                <Send size={14} /> Reenviar E-mail
              </button>
            </div>
          )}

          {(() => {
            switch(currentView) {
              case 'privacy_policy': return <PrivacyPolicy isReviewing={false} onBack={() => setCurrentView('profile')} apiPost={apiPost} setCurrentView={setCurrentView} user={user} setUser={setUser} />;
              case 'verify_email': return <VerifyEmail apiPost={apiPost} setCurrentView={setCurrentView} />;
              case 'forgot_password': return <ForgotPassword onBack={() => setCurrentView('login')} apiPost={apiPost} />;
              case 'reset_password': return <ResetPassword apiPost={apiPost} setCurrentView={setCurrentView} />;
              case 'dashboard': return (
                <Dashboard 
                  patientMode={patientMode}
                  setPatientMode={setPatientMode}
                  setCurrentView={setCurrentView}
                  fetchData={fetchData}
                  todaysMacros={todaysMacros}
                  targets={targets}
                  caloriesBurned={caloriesBurned}
                  stats={stats}
                  uniqueDaysThisMonth={uniqueDaysThisMonth}
                />
              );
              case 'nutritionist_dashboard': return (
                <NutritionistDashboard 
                  setCurrentView={setCurrentView}
                  patients={patients}
                  setPatientMode={setPatientMode}
                  fetchData={fetchData}
                />
              );
              case 'add_patient': return (
                <AddPatient 
                  addPatientEmail={addPatientEmail}
                  setAddPatientEmail={setAddPatientEmail}
                  apiPost={apiPost}
                  showToast={showToast}
                  setCurrentView={setCurrentView}
                  fetchData={fetchData}
                />
              );
              case 'progress': return (
                <Progress 
                  newProgressWeight={newProgressWeight}
                  setNewProgressWeight={setNewProgressWeight}
                  progressInputRef={progressInputRef}
                  progressUploadFiles={progressUploadFiles}
                  setProgressUploadFiles={setProgressUploadFiles}
                  showToast={showToast}
                  newProgressNotes={newProgressNotes}
                  setNewProgressNotes={setNewProgressNotes}
                  handleAddProgress={handleAddProgress}
                  isPhotoUploading={isPhotoUploading}
                  progressSnapshots={progressSnapshots}
                  API_URL={API_URL}
                  user={user}
                  deleteProgress={deleteProgress}
                />
              );
              case 'routines': return (
                <Routines 
                  routines={routines}
                  deleteRoutine={deleteRoutine}
                  setCurrentView={setCurrentView}
                  setSelectedRoutine={setSelectedRoutine}
                  routineInputText={routineInputText}
                  setRoutineInputText={setRoutineInputText}
                  routineInputFiles={routineInputFiles}
                  setRoutineInputFiles={setRoutineInputFiles}
                  isImportingDiet={isImportingDiet}
                  handleImportRoutine={handleImportRoutine}
                  fileInputRef={fileInputRef}
                />
              );
              case 'workout_day': return (
                <WorkoutDay 
                  selectedRoutine={selectedRoutine}
                  setCurrentView={setCurrentView}
                  setSelectedExercise={setSelectedExercise}
                  todaysLogs={todaysLogs}
                  findGifForExercise={findGifForExercise}
                  exerciseGifs={exerciseGifs}
                />
              );
              case 'exercise_detail': return (
                <ExerciseDetail 
                  selectedExercise={selectedExercise}
                  exerciseGifs={exerciseGifs}
                  todaysLogs={todaysLogs}
                  handleSaveLog={handleSaveLog}
                  newLog={newLog}
                  setNewLog={setNewLog}
                  findGifForExercise={findGifForExercise}
                />
              );
              case 'diet': return (
                <Diet 
                  dietPlan={dietPlan}
                  handleDietUpload={handleDietUpload}
                  isImportingDiet={isImportingDiet}
                  userProfile={userProfile}
                  user={user}
                  API_URL={API_URL}
                  showDietDetails={showDietDetails}
                  setShowDietDetails={setShowDietDetails}
                  dietPreview={dietPreview}
                  setDietPreview={setDietPreview}
                  mealText={mealText}
                  setMealText={setMealText}
                  mealImageRef={mealImageRef}
                  setMealFile={setMealFile}
                  mealFile={mealFile}
                  handleCalculateMeal={handleCalculateMeal}
                  isCalculatingMeal={isCalculatingMeal}
                  todaysFoodLogs={todaysFoodLogs}
                  setEditingFoodLog={setEditingFoodLog}
                  setShowEditFoodModal={setShowEditFoodModal}
                  deleteFoodLog={deleteFoodLog}
                  showToast={showToast}
                />
              );
              case 'journey_list': return (
                <JourneyList 
                  journeys={journeys}
                  setCurrentView={setCurrentView}
                  setSelectedJourney={setSelectedJourney}
                  calculateDaysSober={calculateDaysSober}
                  now={now}
                  handleDeleteJourney={handleDeleteJourney}
                  setInputDate={setInputDate}
                  getTodayString={getTodayString}
                  setShowAddJourneyModal={setShowAddJourneyModal}
                />
              );
              case 'journey_detail': return (
                <JourneyDetail 
                  selectedJourney={selectedJourney}
                  calculateDaysSober={calculateDaysSober}
                  now={now}
                  setInputDate={setInputDate}
                  setShowEditDateModal={setShowEditDateModal}
                  quoteOfTheDay={quoteOfTheDay}
                  setShowResetModal={setShowResetModal}
                  newNote={newNote}
                  setNewNote={setNewNote}
                  handleAddNote={handleAddNote}
                  currentJourneyNotes={currentJourneyNotes}
                  deleteNote={deleteNote}
                />
              );
              case 'profile': return (
                <Profile 
                  userProfile={userProfile}
                  API_URL={API_URL}
                  user={user}
                  isUpdatingProfile={isUpdatingProfile}
                  handleUpdateProfile={handleUpdateProfile}
                  editName={editName}
                  setEditName={setEditName}
                  editEmail={editEmail}
                  setEditEmail={setEditEmail}
                  editPhone={editPhone}
                  setEditPhone={setEditPhone}
                  newPass={newPass}
                  setNewPass={setNewPass}
                  handleChangePassword={handleChangePassword}
                  handleLogout={handleLogout}
                  handleResetAccount={handleResetAccount}
                />
              );
              case 'feedback_admin': return (
                <FeedbackAdmin 
                  isLoadingAdminFeedbacks={isLoadingAdminFeedbacks}
                  adminFeedbacks={adminFeedbacks}
                  handleUpdateFeedbackStatus={handleUpdateFeedbackStatus}
                />
              );
              default: return null;
            }
          })()}
        </div>
      </div>

      {currentView !== 'verify_email' && currentView !== 'privacy_policy' && (
        <BottomNav 
          currentView={currentView}
          setCurrentView={setCurrentView}
          user={user}
          userProfile={userProfile}
          fetchAdminFeedbacks={fetchAdminFeedbacks}
        />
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
