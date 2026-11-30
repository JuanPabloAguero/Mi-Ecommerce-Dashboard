import { apiRequest } from './api'; // petición genérica a la API

// Totales para la pantalla de Home.
// GET /api/stats (ruta protegida con JWT) devuelve { totalProducts, totalCategories }
export async function getSummary() {
  const { totalProducts, totalCategories } = await apiRequest('/stats');
  return { totalProducts, totalCategories };
}
