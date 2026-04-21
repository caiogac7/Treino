import React, { useState } from 'react';
import { Activity, ImageOff } from 'lucide-react';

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

export default MediaViewer;
