import { useEffect } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
  message: string;
  type: ToastType;
  duration?: number;
  onClose: () => void;
}

export default function Toast({ message, type, duration = 5000, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: '✓',
    error: '✗',
    info: 'ℹ',
    warning: '⚠'
  };

  const styles: Record<ToastType, string> = {
    success: 'bg-ok/10 border-ok/30 text-ok',
    error: 'bg-danger/10 border-danger/30 text-danger',
    info: 'bg-sky/10 border-sky/30 text-sky',
    warning: 'bg-warn/10 border-warn/30 text-warn'
  };

  return (
    <div 
      className={`flex items-center gap-3 p-4 rounded-lg border shadow-soft animate-slide-in ${styles[type]}`} 
      role="alert"
    >
      <span className="text-xl flex-shrink-0">{icons[type]}</span>
      <span className="flex-1">{message}</span>
      <button 
        onClick={onClose} 
        className="text-2xl opacity-70 hover:opacity-100 transition"
        aria-label="Close"
      >
        ×
      </button>
    </div>
  );
}
