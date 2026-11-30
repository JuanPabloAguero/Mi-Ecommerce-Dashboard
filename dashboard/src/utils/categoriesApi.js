import { apiRequest } from './api'; // petición genérica a la API

// Lista de categorías ({ id, name }): GET /api/categories
export function getCategories() {
  return apiRequest('/categories');
}
