import { exerciseDatabase } from '../constants';

export const getToday = () => new Date().toLocaleDateString('en-CA');

export const getYesterday = () => { 
  const d = new Date(); 
  d.setDate(d.getDate() - 1); 
  return d.toLocaleDateString('en-CA'); 
};

export const getTodayString = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getTimestampFromDateString = (dateStr) => {
  if (!dateStr) return Date.now();
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).getTime();
};

export const calculateDaysSober = (startDateTs, nowTs) => {
  if (!startDateTs) return 0;
  const start = new Date(startDateTs); start.setHours(0, 0, 0, 0);
  const current = new Date(nowTs); current.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

export const findGifForExercise = (exerciseName, cachedGifs = {}) => {
  const normalize = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const searchName = normalize(exerciseName);
  
  if (cachedGifs[exerciseName]) return cachedGifs[exerciseName];

  for (const key in exerciseDatabase) {
    const dbName = normalize(exerciseDatabase[key].name);
    if (searchName.includes(dbName) || dbName.includes(searchName)) return exerciseDatabase[key].gif;
  }
  return 'https://placehold.co/600x400/1e293b/475569?text=Carregando+GIF...';
};

export const compressImage = (file, maxSizePx = 1200, quality = 0.75) =>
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
