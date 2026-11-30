import { apiGet } from './api'; // GET a la API (agrega el token Bearer si está configurado)

// Totales para la pantalla de Home.
// GET /api/stats (ruta protegida con JWT) devuelve { totalProducts, totalCategories }
export async function getSummary() {
  const { totalProducts, totalCategories } = await apiGet('/stats');
  return { totalProducts, totalCategories };
}
