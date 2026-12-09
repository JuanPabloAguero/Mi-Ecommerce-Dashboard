import { Routes, Route, Navigate } from 'react-router'; // Routes agrupa las rutas; Route mapea una URL a un componente; Navigate redirige de una ruta a otra
import './App.css'; // estilos de la app principal
import Home from './pages/Home/Home'; // página de inicio

// Estructura general de la UI (Sidebar + Main Area)
import MainLayout from './components/templates/MainLayout/MainLayout';
import Profile from './pages/Profile/Profile'; // página de perfil del usuario actual
import NotFound from './pages/NotFound/NotFound'; // página de error 404 para rutas no encontradas
import Login from './pages/Login/Login'; // página de inicio de sesión
import ProtectedRoute from './components/templates/ProtectedRoute/ProtectedRoute'; // componente que protege las rutas privadas

// Páginas de productos
import ProductsList from './pages/Products/ProductsList/ProductsList';
import ProductView from './pages/Products/ProductView/ProductView';
import ProductForm from './pages/Products/ProductForm/ProductForm';

// Páginas de categorías
import CategoriesList from './pages/Categories/CategoriesList/CategoriesList';
import CategoryView from './pages/Categories/CategoryView/CategoryView';
import CategoryForm from './pages/Categories/CategoryForm/CategoryForm';

// Páginas de usuarios
import UsersList from './pages/Users/UsersList/UsersList';
import UserView from './pages/Users/UserView/UserView';
import UserForm from './pages/Users/UserForm/UserForm';

// Componente principal: define las rutas; todas se muestran dentro del
// Main Area de MainLayout, junto al Sidebar
function App() {
  return (
    <Routes> {/* Rutas de la aplicación*/}
      <Route path="/login" element={<Login />} /> {/* Ruta pública, fuera del layout y de la protección */}
      <Route element={<ProtectedRoute />}> {/* Ruta "guardia" sin path; si no hay sesión redirige a /login */}
        <Route element={<MainLayout />}> {/* Ruta "layout": sin path, envuelve a todas las demás con MainLayout (renderizan en su <Outlet />) */}
          {/* Inicio: vive en /home; la raíz "/" redirige ahí para que siga funcionando. */}
          <Route path="/" element={<Navigate to="/home" replace />} /> {/* Ruta para redirigir de la raíz a /home, replace evita que "/" quede en el historial (si no, el botón Atrás volvería a redirigir) */}
          <Route path="/home" element={<Home />} /> {/* Ruta para ver la página de inicio*/}

          {/* Productos: React Router prioriza "/products/new" sobre "/products/:id" sin importar el orden */}
          <Route path="/products" element={<ProductsList />} /> {/* Ruta para ver todos los productos*/}
          <Route path="/products/new" element={<ProductForm />} /> {/* Ruta para crear un nuevo producto*/}
          <Route path="/products/:id" element={<ProductView />} /> {/* Ruta para ver un producto específico (:id es el identificador dinámico en la URL) */}
          <Route path="/products/:id/edit" element={<ProductView />} /> {/* La edición vive en ProductView, así que /edit abre la misma vista */}

          {/* Categorías */}
          <Route path="/categories" element={<CategoriesList />} /> {/* Ruta para ver todas las categorías*/}
          <Route path="/categories/new" element={<CategoryForm />} /> {/* Ruta para crear una nueva categoría*/}
          <Route path="/categories/:id" element={<CategoryView />} /> {/* Ruta para ver una categoría específica*/}
          <Route path="/categories/:id/edit" element={<CategoryView />} /> {/* La edición vive en CategoryView, así que /edit abre la misma vista */}

          {/* Usuarios */}
          <Route path="/users" element={<UsersList />} /> {/* Ruta para ver todos los usuarios*/}
          <Route path="/users/new" element={<UserForm />} /> {/* Ruta para crear un nuevo usuario*/}
          <Route path="/users/:id" element={<UserView />} /> {/* Ruta para ver un usuario específico*/}
          <Route path="/users/:id/edit" element={<UserView />} /> {/* La edición vive en UserView, así que /edit abre la misma vista */}

          {/* Perfil del usuario actual */}
          <Route path="/profile" element={<Profile />} /> {/* Ruta para ver el perfil del usuario actual*/}

          {/* Ruta por defecto: "*" captura cualquier URL inexistente o aún no implementada (Error 404);
              queda dentro del layout para que el Sidebar siga visible */}
          <Route path="*" element={<NotFound />} /> {/* Ruta para ver la página de error 404*/}
        </Route>
      </Route>
    </Routes>
  );
}

export default App; // exporta el componente principal de la aplicación
