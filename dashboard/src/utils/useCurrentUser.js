import { useAuth } from '../context/useAuth'; // sesión real

// Usuario por defecto mientras no haya sesiones
const guestUser = { name: 'Usuario' };

export function useCurrentUser() { // hook personalizado para obtener el usuario actual
  const { user } = useAuth(); // usuario autenticado (o null)
  return user || guestUser; // Header y Sidebar no cambian; si no hay sesión, cae al usuario por defecto
}
