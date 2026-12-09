import { getToken } from './tokenStorage'; // el token se lee de la sesión guardada en localStorage

// URL base de la API REST de Express
// Se lee de .env (o de las variables de entorno de Render); si no existe, usa la local.
// Se limpian espacios y barras finales ("/") para evitar URLs duplicadas como ".../api//products".
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api')
  .trim()
  .replace(/\/+$/, '');

// Origen del servidor (sin "/api"): desde ahí Express sirve las imágenes estáticas (/images/...)
export const API_ORIGIN = API_URL.replace(/\/api$/, '');

// URL del servidor WebSocket (reemplaza http/https por ws/wss en el mismo origen que la API)
export const WS_URL = API_ORIGIN.replace(/^http/, 'ws');

// Petición genérica a la API (GET por defecto). Devuelve el JSON de la respuesta.
// Si la API responde con error, lanza un Error con el mensaje de la API,
// el código HTTP en "status" y la lista de problemas en "details"
export async function apiRequest(path, { method = 'GET', body } = {}) {
  const headers = {}; // encabezados de la petición
  if (body !== undefined) headers['Content-Type'] = 'application/json'; // si tiene body añadir header para indicar body JSON 
  const token = getToken(); // token de acceso (JWT) para las rutas protegidas de la API, se lee en cada petición, así siempre usa el token vigente
  if (token) headers.Authorization = `Bearer ${token}`; // formato que espera verifyToken para rutas protegidas

  const res = await fetch(`${API_URL}${path}`, { // petición genérica a la API usando fetch
    method, // método de la petición (GET, POST, PUT, DELETE, etc.)
    headers, // encabezados de la petición (Content-Type si hay body y Authorization con el token si existe)
    body: body !== undefined ? JSON.stringify(body) : undefined, // body de la petición, si existe lo convierte a JSON
  });

  // Las respuestas de error de la API tienen la forma { error, details }
  const data = await res.json().catch(() => null); // obtenemos la respuesta JSON (o null si la respuesta no trae JSON válido)
  if (!res.ok) { // si la respuesta no es exitosa
    // 401 con token enviado = token vencido o inválido; se avisa a la app para cerrar la sesión.
    // Si no había token (ej: credenciales mal puestas en el login) no se avisa, para no entrar en bucles
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:unauthorized')); // disptachEvent avisa a la app para cerrar sesión
    const error = new Error(data?.error || `Error ${res.status}`); // creamos un error con el mensaje de la API
    error.status = res.status; // añadimos el código HTTP
    error.details = data?.details || []; // añadimos los detalles de la API
    throw error; // lanzamos el error
  }
  return data; // devolvemos la respuesta JSON
}

// Convierte el campo "image" de un producto en una URL que el dashboard pueda cargar
// (el dashboard corre en otro puerto, así que las rutas relativas necesitan el origen del servidor)
export function getImageUrl(image) {
  const value = (image || '').trim(); // evita errores con null/undefined y quita espacios extra
  if (value === '') return `${API_ORIGIN}/images/default-product.png`; // sin imagen: la de por defecto del servidor
  if (/^(https?:)?\/\//.test(value) || value.startsWith('data:')) return value; // ya es una URL completa (http/https o data URI)
  return `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`; // ruta relativa del servidor (asegura una "/" entre origen y ruta)
}
