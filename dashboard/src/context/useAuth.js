import { useContext } from 'react';
import { AuthContext } from './AuthContext';

// Acceso a la sesión desde cualquier componente: const { user, login, logout } = useAuth();
export function useAuth() { // hook personalizado para acceder al contexto de autenticación
  const context = useContext(AuthContext); // accede al contexto de autenticación
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>'); // evita olvidar el proveedor
  return context; // devuelve el contexto de autenticación
}
