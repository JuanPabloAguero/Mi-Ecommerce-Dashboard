// Guarda la sesión (token JWT + datos del usuario) en localStorage para que sobreviva al recargar la página.
// Alternativa: sessionStorage (se borra al cerrar la pestaña). Ninguna es inmune a XSS; la mitigación real es no inyectar HTML sin sanear.
const TOKEN_KEY = 'auth_token'; // clave bajo la que se guarda el JWT
const USER_KEY = 'auth_user'; // clave bajo la que se guardan los datos del usuario 

// devuelve el JWT o null si no hay sesión
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// obtiene el usuario guardado en localStorage
export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)); // el usuario se guarda como texto JSON
  } catch {
    return null; // JSON corrupto: se trata como sin sesión
  }
}

// guarda el token y el usuario en localStorage
export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user)); // serializa el objeto usuario a texto JSON
}

// elimina el token y el usuario de localStorage
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Lee la fecha de expiración (claim "exp", en segundos) del payload del JWT.
// Solo se decodifica para saber cuándo vence: la firma la valida el servidor, nunca el cliente.
export function getTokenExpiration(token) {
  try {
    const payload = token.split('.')[1]; // un JWT es header.payload.signature, entonces el payload es la segunda parte (índice 1)
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/')); // base64url → base64 → texto, remplaza los caracteres especiales del formato base64url (-) y (_) por (+) y (/) para que sea base64
    return JSON.parse(json).exp * 1000; // a milisegundos, para comparar con Date.now() y que expire el token, de esta forma se puede renovar el token antes de que expire
  } catch {
    return 0; // token ilegible: se considera vencido
  }
}
