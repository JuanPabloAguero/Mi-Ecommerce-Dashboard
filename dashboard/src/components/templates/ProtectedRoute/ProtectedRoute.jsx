import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../../context/useAuth';

// Ruta "guardia": si hay sesión muestra las rutas hijas (<Outlet />); si no, redirige al login
function ProtectedRoute() {
  const { user } = useAuth(); // hook personalizado para obtener el usuario actual
  const location = useLocation(); // para volver a la página pedida después de loguearse
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />; // si no hay usuario, redirige al login (replace evita volver atrás)
  return <Outlet />; // si hay usuario, muestra las rutas hijas
}

export default ProtectedRoute;
