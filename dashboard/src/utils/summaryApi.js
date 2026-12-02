import { apiRequest } from './api'; // petición genérica a la API

// Totales para la pantalla de Home.
// GET /api/stats (ruta protegida con JWT) devuelve { totalProducts, totalCategories, totalUsers }
export async function getSummary() {
  const { totalProducts, totalCategories, totalUsers } = await apiRequest('/stats'); // Obtiene los totales
  return { totalProducts, totalCategories, totalUsers }; // Devuelve los totales
}
