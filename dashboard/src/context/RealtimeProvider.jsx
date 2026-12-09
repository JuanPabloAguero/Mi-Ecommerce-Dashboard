import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RealtimeContext } from './RealtimeContext';
import { useAuth } from './useAuth';
import { WS_URL } from '../utils/api';
import { getToken } from '../utils/tokenStorage';

const RECONNECT_DELAY_MS = 3000; // espera 3s antes de reintentar conexión WS
const TOAST_DURATION_MS = 4500; // duración visible de cada notificación (toast)
const MAX_TOASTS = 4; // máximo de toasts simultáneos en pantalla

// Proveedor de tiempo real (WebSocket): mantiene la presencia de admins y la cola de toasts de actividad
export function RealtimeProvider({ children }) {
  const { user } = useAuth(); // usuario autenticado (null si no hay sesión)
  const [connected, setConnected] = useState(false); // indica si el WS está autenticado y activo
  const [onlineAdmins, setOnlineAdmins] = useState([]); // lista de administradores conectados
  const [toasts, setToasts] = useState([]); // cola de notificaciones visibles

  const toastTimersRef = useRef(new Map()); // Timers de timeouts de toasts
  const nextToastIdRef = useRef(1); // ID único para cada toast

  // Cierra un toast manualmente o al cumplirse su temporizador
  const dismissToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) { // si aún tenía un cierre automático pendiente, lo cancela
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id)); // quita el toast de la lista
  }, []);

  // Agrega un toast nuevo, limita la cantidad visible y programa su cierre automático
  const pushToast = useCallback((payload) => {
    const id = nextToastIdRef.current++; // genera un ID incremental
    const newToast = {
      id,
      entity: payload.entity || 'system', // ej: 'product', 'category', 'user'
      action: payload.action || 'info', // ej: 'created', 'updated', 'deleted'
      message: payload.message,
      timestamp: payload.timestamp || new Date().toISOString(),
    };

    setToasts((prev) => {
      const updated = [...prev, newToast]; // Agrega el nuevo toast al final
      // Si se supera el máximo, se descartan los más antiguos y se limpian sus timers
      while (updated.length > MAX_TOASTS) {
        const removed = updated.shift(); // saca el más antiguo (primero en la cola)
        const oldTimer = toastTimersRef.current.get(removed.id);
        if (oldTimer) {
          clearTimeout(oldTimer); // evita que el timer del toast descartado siga corriendo
          toastTimersRef.current.delete(removed.id);
        }
      }
      return updated;
    });

    const timer = setTimeout(() => {
      dismissToast(id);
    }, TOAST_DURATION_MS); // programa el cierre automático del toast
    toastTimersRef.current.set(id, timer); // guarda el timer para poder cancelarlo antes si hace falta
  }, [dismissToast]);

  // Limpia todos los temporizadores de toasts al desmontar el proveedor
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  // Gestiona la conexión WebSocket autenticada con JWT mientras haya sesión de admin
  useEffect(() => {
    if (!user) return undefined; // sin sesión activa no abre conexión WS

    let unmounted = false; // bandera para evitar reconexiones si el componente ya se desmontó
    let socket = null; // referencia al WebSocket activo
    let reconnectTimer = null; // timer del próximo intento de reconexión

    function clearReconnectTimer() {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    }

    function connect() {
      clearReconnectTimer(); // cancela cualquier reconexión pendiente antes de abrir otra
      const token = getToken();
      if (!token || unmounted) return; // sin token o ya desmontado, no conecta

      const ws = new WebSocket(WS_URL);
      socket = ws;

      // Una vez conectado, envía el token JWT para autenticarse
      ws.onopen = () => {
        // Primer mensaje de autenticación: evita enviar el JWT en la URL
        ws.send(JSON.stringify({ type: 'admin:auth', payload: { token } }));
      };

      // Maneja mensajes recibidos del servidor
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'admin:presence' && data.payload) { // evento con la lista actual de admins conectados
            setConnected(true); // confirma que el servidor aceptó la autenticación
            setOnlineAdmins(Array.isArray(data.payload.admins) ? data.payload.admins : []);
          } else if (data.type === 'admin:activity' && data.payload?.message) { // evento de actividad (cambios en productos/categorías/usuarios)
            pushToast(data.payload);
          }
        } catch {
          // Ignora mensajes que no sean JSON válido
        }
      };

      // Maneja el cierre de la conexión WebSocket
      ws.onclose = (event) => {
        if (unmounted) return; // si fue cierre intencional al desmontar, no reconecta

        setConnected(false);
        setOnlineAdmins([]);

        // 4001 = token inválido/vencido -> avisa a AuthProvider para cerrar sesión
        if (event.code === 4001) {
          window.dispatchEvent(new Event('auth:unauthorized'));
          return;
        }
        // 4003 = sin permisos de administrador -> no reintentar en bucle
        if (event.code === 4003) {
          return;
        }

        reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS); // reintenta conectar tras la pausa configurada
      };

      // Maneja errores de conexión
      ws.onerror = () => {
        ws.close(); // fuerza el cierre para disparar onclose y activar la reconexión
      };
    }

    // Conecta al WebSocket
    connect();

    return () => { // limpieza al cerrar sesión o desmontar
      unmounted = true;
      clearReconnectTimer();
      if (socket) { // limpia los handlers antes de cerrar para evitar disparos tardíos
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
      }
    };
  }, [user, pushToast]);

  // useMemo para optimizar el rendimiento: solo recalcula el valor cuando cambian las dependencias
  const value = useMemo(
    () => ({ connected, onlineAdmins, toasts, dismissToast }),
    [connected, onlineAdmins, toasts, dismissToast]
  );

  // Renderiza el proveedor con el valor calculado
  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}
