import { apiRequest } from './api'; // petición genérica (maneja errores con { status, details })

// POST /api/auth/login → { token, user }. Lanza Error (status 401) si las credenciales son inválidas
export function login(email, password) {
  return apiRequest('/auth/login', { method: 'POST', body: { email, password } });
}
