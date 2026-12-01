import { apiRequest } from './api'; // petición genérica a la API

// Lista de categorías ({ id, name }): GET /api/categories
export function getCategories() {
  return apiRequest('/categories');
}

// Una categoría: GET /api/categories/:id
export function getCategory(id) {
  return apiRequest(`/categories/${id}`);
}

// Modifica una categoría: PUT /api/categories/:id (solo se envía su nombre). Requiere token de administrador
export function updateCategory(id, category) {
  return apiRequest(`/categories/${id}`, { method: 'PUT', body: category });
}

// Elimina una categoría: DELETE /api/categories/:id. Requiere token de administrador
export function deleteCategory(id) {
  return apiRequest(`/categories/${id}`, { method: 'DELETE' });
}

// Crea una categoría: POST /api/categories (solo se envía su nombre). Requiere token de administrador.
// La API responde 201 con la categoría creada, que incluye su id
export function createCategory(category) {
  return apiRequest('/categories', { method: 'POST', body: category });
}
