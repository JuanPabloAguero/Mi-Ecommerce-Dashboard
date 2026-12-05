import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RealtimeContext } from './RealtimeContext';
import { useAuth } from './useAuth';
import { WS_URL } from '../utils/api';
import { getToken } from '../utils/tokenStorage';

const RECONNECT_DELAY_MS = 3000;
const TOAST_DURATION_MS = 4500;
const MAX_TOASTS = 4;

// Proveedor de tiempo real (WebSocket): mantiene la presencia de admins y la cola de toasts de actividad
export function RealtimeProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);
  const [onlineAdmins, setOnlineAdmins] = useState([]);
  const [toasts, setToasts] = useState([]);

  const toastTimersRef = useRef(new Map()); // Timers de timeouts de toasts
  const nextToastIdRef = useRef(1); // ID único para cada toast

  // Cierra un toast manualmente o al cumplirse su temporizador
  const dismissToast = useCallback((id) => {
    const timer = toastTimersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Agrega un toast nuevo, limita la cantidad visible y programa su cierre automático
  const pushToast = useCallback((payload) => {
    const id = nextToastIdRef.current++;
    const newToast = {
      id,
      entity: payload.entity || 'system',
      action: payload.action || 'info',
      message: payload.message,
      timestamp: payload.timestamp || new Date().toISOString(),
    };

    setToasts((prev) => {
      const updated = [...prev, newToast]; // Agrega el nuevo toast al final
      // Si se supera el máximo, se descartan los más antiguos y se limpian sus timers
      while (updated.length > MAX_TOASTS) {
        const removed = updated.shift();
        const oldTimer = toastTimersRef.current.get(removed.id);
        if (oldTimer) {
          clearTimeout(oldTimer);
          toastTimersRef.current.delete(removed.id);
        }
      }
      return updated;
    });

    const timer = setTimeout(() => {
      dismissToast(id);
    }, TOAST_DURATION_MS);
    toastTimersRef.current.set(id, timer);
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
    if (!user) return undefined;

    let unmounted = false;
    let socket = null;
    let reconnectTimer = null;

    function clearReconnectTimer() {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    }

    function connect() {
      clearReconnectTimer();
      const token = getToken();
      if (!token || unmounted) return;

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

          if (data.type === 'admin:presence' && data.payload) {
            setConnected(true);
            setOnlineAdmins(Array.isArray(data.payload.admins) ? data.payload.admins : []);
          } else if (data.type === 'admin:activity' && data.payload?.message) {
            pushToast(data.payload);
          }
        } catch {
          // Ignora mensajes que no sean JSON válido
        }
      };

      // Maneja el cierre de la conexión WebSocket
      ws.onclose = (event) => {
        if (unmounted) return;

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

        reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
      };

      // Maneja errores de conexión
      ws.onerror = () => {
        ws.close();
      };
    }

    // Conecta al WebSocket
    connect();

    return () => {
      unmounted = true;
      clearReconnectTimer();
      if (socket) {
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
