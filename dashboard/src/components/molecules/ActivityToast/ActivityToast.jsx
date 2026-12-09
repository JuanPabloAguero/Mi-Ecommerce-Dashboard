import { useRealtime } from '../../../context/useRealtime'; // estado de notificaciones en tiempo real
import './ActivityToast.css'; // estilos propios del componente

// Ícono por defecto según el tipo de entidad afectada
const ENTITY_ICONS = {
  product: '📦',
  category: '🏷️',
  user: '👤',
};

// Lista flotante de notificaciones (toasts) de actividad en tiempo real
function ActivityToast() {
  const { toasts, dismissToast } = useRealtime(); // cola de toasts activos y función para cerrarlos

  if (toasts.length === 0) return null; // no renderiza el contenedor si no hay notificaciones

  return (
    // aria-live="polite" anuncia nuevos toasts sin interrumpir al lector de pantalla
    <div className="activity-toast-list" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`activity-toast activity-toast--${toast.action}`} // variante visual según la acción (created, updated, deleted)
        >
          <span className="activity-toast__icon" aria-hidden="true">
            {ENTITY_ICONS[toast.entity] || '🔔'} {/* respaldo genérico si la entidad no tiene ícono */}
          </span>
          <span className="activity-toast__message">{toast.message}</span>
          <button
            type="button"
            className="activity-toast__close"
            aria-label="Cerrar notificación"
            onClick={() => dismissToast(toast.id)} // cierra manualmente el toast antes de que expire
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default ActivityToast;
