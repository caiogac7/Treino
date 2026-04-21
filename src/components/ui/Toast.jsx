import React, { useEffect } from 'react';

const Toast = ({ message, type, onClose }) => {
  useEffect(() => { const timer = setTimeout(onClose, 2500); return () => clearTimeout(timer); }, [onClose]);
  const colors = type === 'error' ? 'bg-rose-500/20 border-rose-500/50 text-rose-200' : type === 'info' ? 'bg-blue-500/20 border-blue-500/50 text-blue-200' : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-200';
  return <div className={`fixed top-safe left-1/2 -translate-x-1/2 z-[100] px-6 py-3.5 mt-4 rounded-2xl border backdrop-blur-xl animate-in slide-in-from-top-4 w-11/12 max-w-sm text-center shadow-2xl font-semibold tracking-wide ${colors}`}>{message}</div>;
};

export default Toast;
