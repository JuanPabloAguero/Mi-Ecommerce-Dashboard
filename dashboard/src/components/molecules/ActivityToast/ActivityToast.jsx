import { useRealtime } from '../../../context/useRealtime';
import './ActivityToast.css';

const ENTITY_ICONS = {
  product: '📦',
  category: '🏷️',
  user: '👤',
};

// Lista flotante de notificaciones (toasts) de actividad en tiempo real
function ActivityToast() {
  const { toasts, dismissToast } = useRealtime();

  if (toasts.length === 0) return null;

  return (
    <div className="activity-toast-list" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`activity-toast activity-toast--${toast.action}`}
        >
          <span className="activity-toast__icon" aria-hidden="true">
            {ENTITY_ICONS[toast.entity] || '🔔'}
          </span>
          <span className="activity-toast__message">{toast.message}</span>
          <button
            type="button"
            className="activity-toast__close"
            aria-label="Cerrar notificación"
            onClick={() => dismissToast(toast.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default ActivityToast;
