import { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthContext } from './AuthContext';
import { login as loginRequest } from '../utils/authApi'; // POST /auth/login
import { getToken, getStoredUser, saveSession, clearSession, getTokenExpiration } from '../utils/tokenStorage';

// Lee la sesión guardada; si el token ya venció, la descarta (así no se "restaura" una sesión muerta)
function loadSession() {
  const token = getToken();
  if (!token || getTokenExpiration(token) <= Date.now()) { // sin token o ya vencido
    clearSession(); // limpia datos residuales de localStorage
    return null;
  }
  return getStoredUser(); // si el token existe y no ha expirado, devuelve el usuario almacenado
}

// Proveedor de autenticación: guarda el usuario actual y expone login/logout
export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession); // se evalúa una sola vez al montar (inicializador perezoso)

  // Inicia sesión: pide el token, exige rol admin (es un panel de administración) y guarda la sesión
  const login = useCallback(async (email, password) => {
    const { token, user: loggedUser } = await loginRequest(email, password);
    if (loggedUser.role !== 'admin') { // bloquea el acceso a usuarios que no son administradores
      const error = new Error('Solo los administradores pueden acceder al dashboard');
      error.status = 403; // código HTTP "Forbidden" (sin permisos)
      throw error; // no se guarda nada
    }
    saveSession(token, loggedUser); // persiste para sobrevivir a recargas
    setUser(loggedUser); // actualiza la UI
  }, []);

  // Cierra sesión: borra token y usuario
  const logout = useCallback(() => { // useCallback memoriza la función para evitar re-renderizados innecesarios en componentes hijos
    clearSession(); // borra el token y el usuario del almacenamiento local
    setUser(null); // elimina el usuario del estado local (desloguea al usuario)
  }, []);

  // Cierra la sesión automáticamente cuando el token vence (timer) o cuando la API responde 401 (evento de api.js)
  useEffect(() => {
    if (!user) return; // sin sesión no hay nada que vigilar
    const msLeft = getTokenExpiration(getToken()) - Date.now(); // tiempo restante del token
    const timer = setTimeout(logout, Math.max(msLeft, 0)); // al vencer, cierra la sesión
    window.addEventListener('auth:unauthorized', logout); // 401 enviado desde api.js
    return () => { // limpieza al cambiar el usuario o desmontar
      clearTimeout(timer);
      window.removeEventListener('auth:unauthorized', logout);
    };
  }, [user, logout]); // se ejecuta cuando cambia user o logout

  // useMemo evita re-renderizar a todos los consumidores si no cambió la sesión
  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
