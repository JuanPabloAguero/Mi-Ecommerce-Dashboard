import { useContext } from 'react';
import { RealtimeContext } from './RealtimeContext';

// Acceso al estado en tiempo real desde cualquier componente dentro de MainLayout
export function useRealtime() {
  const context = useContext(RealtimeContext);
  if (!context) throw new Error('useRealtime debe usarse dentro de <RealtimeProvider>'); // evita usarlo fuera del proveedor
  return context;
}
