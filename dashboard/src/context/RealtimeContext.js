import { createContext } from 'react';

// Contexto que comparte el estado en tiempo real (conexión WS, admins en línea y toasts de actividad)
export const RealtimeContext = createContext(null); // valor inicial null hasta que lo provea <RealtimeProvider>
