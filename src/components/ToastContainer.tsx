import { useToast } from '../contexts/ToastContext';
import { ToastMessage } from '../types';

const getToastIcon = (type: ToastMessage['type']): string => {
  const icons: Record<ToastMessage['type'], string> = {
    success: 'check_circle',
    error: 'error',
    warning: 'warning',
    info: 'info',
  };
  return icons[type];
};

const getToastClasses = (type: ToastMessage['type']): string => {
  const variants: Record<ToastMessage['type'], string> = {
    success: 'r-alert-success',
    error: 'r-alert-danger',
    warning: 'r-alert-warning',
    info: 'r-alert-info',
  };
  return variants[type];
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="r-toast-container">
      {toasts.map((toast: ToastMessage) => (
        <div
          key={toast.id}
          className={`r-toast ${getToastClasses(toast.type)}`}
          role="alert"
        >
          <span className="material-icons-round r-toast-icon">
            {getToastIcon(toast.type)}
          </span>
          <div className="r-toast-body">
            <div className="r-toast-title">{toast.title}</div>
            {toast.message && (
              <div className="r-toast-msg">{toast.message}</div>
            )}
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="r-toast-close"
            aria-label="Fermer"
          >
            <span className="material-icons-round">close</span>
          </button>
        </div>
      ))}
    </div>
  );
};
