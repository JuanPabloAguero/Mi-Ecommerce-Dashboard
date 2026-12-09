import { apiRequest } from './api'; // petición genérica a la API

// Roles permitidos por la API de Express (schema.sql / userService.js)
export const USER_ROLES = [
  { value: 'consumer', label: 'Consumidor' },
  { value: 'admin', label: 'Administrador' },
];

// Devuelve la etiqueta legible de un rol ('consumer' -> 'Consumidor', 'admin' -> 'Administrador')
export function getRoleLabel(role) {
  const found = USER_ROLES.find((item) => item.value === role);  //busca el rol en el array USER_ROLES y devuelve el objeto encontrado
  return found ? found.label : role || 'Sin rol';  //si encuentra el rol, devuelve la etiqueta, si no, devuelve el rol o 'Sin rol'
}

// Formatea el campo created_at (SQLite CURRENT_TIMESTAMP en UTC: "YYYY-MM-DD HH:MM:SS") a fecha local legible
export function formatUserDate(dateString) {
  if (!dateString) return 'Sin fecha'; // si no hay fecha guardada, muestra texto por defecto
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(dateString) // Valida que el string tenga el formato "YYYY-MM-DD HH:MM:SS"
    ? `${dateString.replace(' ', 'T')}Z` // Si es valido, lo formatea a "YYYY-MM-DDTHH:MM:SSZ"
    : dateString; // Si no es valido, devuelve el string original
  const date = new Date(normalized); // Crea un objeto Date a partir del string formateado
  if (Number.isNaN(date.getTime())) return dateString; // Si la fecha es invalida, devuelve el string original
  return date.toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' }); //Formatea la fecha a un formato local legible (zona horaria del navegador en es-AR)
  
}

// Lista de usuarios ({ id, name, email, role, created_at }): GET /api/users (requiere token de administrador)
export function getUsers() {
  return apiRequest('/users');
}

// Un usuario: GET /api/users/:id (requiere token de administrador)
export function getUser(id) {
  return apiRequest(`/users/${id}`);
}

// Crea un usuario: POST /api/users ({ name, email, password, role }). Requiere token de administrador.
// La API responde 201 con el usuario creado, que incluye su id y created_at
export function createUser(user) {
  return apiRequest('/users', { method: 'POST', body: user });
}

// Modifica un usuario: PUT /api/users/:id ({ name, email, role }). Requiere token de administrador
export function updateUser(id, user) {
  return apiRequest(`/users/${id}`, { method: 'PUT', body: user });
}

// Elimina un usuario: DELETE /api/users/:id. Requiere token de administrador
export function deleteUser(id) {
  return apiRequest(`/users/${id}`, { method: 'DELETE' });
}
