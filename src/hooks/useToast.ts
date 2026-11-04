import { useState, useCallback } from 'react';
import { ToastMessage } from '../types';

let toastId = 0;

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = String(++toastId);
    const newToast: ToastMessage = { id, duration: 5000, ...toast };
    setToasts(prev => [...prev, newToast]);
    if (newToast.duration) {
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), newToast.duration);
    }
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const success = useCallback((title: string, message?: string) => (
    addToast({ type: 'success', title, message: message || '' })
  ), [addToast]);

  const error = useCallback((title: string, message?: string) => (
    addToast({ type: 'error', title, message: message || '' })
  ), [addToast]);

  const warning = useCallback((title: string, message?: string) => (
    addToast({ type: 'warning', title, message: message || '' })
  ), [addToast]);

  const info = useCallback((title: string, message?: string) => (
    addToast({ type: 'info', title, message: message || '' })
  ), [addToast]);

  const clearAll = useCallback(() => setToasts([]), []);

  return { toasts, addToast, removeToast, success, error, warning, info, clearAll };
};
