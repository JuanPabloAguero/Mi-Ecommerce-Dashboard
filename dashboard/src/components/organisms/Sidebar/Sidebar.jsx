import { NavLink } from 'react-router'; // enlace que marca con la clase "active" la ruta actual
import { useCurrentUser } from '../../../utils/useCurrentUser'; // usuario actual (centralizado en utils)
import { useAuth } from '../../../context/useAuth'; // acceso a logout para cerrar la sesión
import { useRealtime } from '../../../context/useRealtime'; // presencia de administradores en línea
import './Sidebar.css'; // estilos propios del componente

// Menú lateral (organismo del modelo atómico).
// Recibe por props si está abierto (solo se usa en pantallas chicas) y cómo cerrarse
function Sidebar({ isOpen, onClose }) {
  const currentUser = useCurrentUser(); // hook personalizado que obtiene el usuario actual para mostrar su nombre e inicial en el perfil
  const { logout } = useAuth(); // función que borra la sesión (ProtectedRoute redirige a /login)
  const { connected, onlineAdmins } = useRealtime(); // estado de conexión WS y lista de admins conectados

  // Texto de estado según conexión WebSocket y cantidad de admins conectados
  const presenceLabel = connected
    ? `${onlineAdmins.length} ${onlineAdmins.length === 1 ? 'admin en línea' : 'admins en línea'}`
    : 'Sin conexión en vivo';

  return (
    // La clase "sidebar--open" lo muestra cuando se abre en pantallas de 1024px o menos
    <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
      <h2 className="sidebar__logo">Mi Ecommerce</h2>

      {/* Al hacer clic en un enlace se cierra el Sidebar (útil en pantallas chicas) */}
      <nav className="sidebar__nav">
        {/* Inicio apunta a /home (antes "/"); no necesita "end" porque /home no tiene rutas hijas */}
        <NavLink to="/home" className="sidebar__link" onClick={onClose}>
          <span className="sidebar__icon" aria-hidden="true">🏠</span> {/* ícono decorativo */}
          Inicio
        </NavLink>
        {/* NavLink queda activo también en rutas hijas (/products/7), así se sigue marcando la sección actual */}
        <NavLink to="/products" className="sidebar__link" onClick={onClose}>
          <span className="sidebar__icon" aria-hidden="true">📦</span>
          Productos
        </NavLink>
        <NavLink to="/categories" className="sidebar__link" onClick={onClose}>
          <span className="sidebar__icon" aria-hidden="true">🏷️</span>
          Categorías
        </NavLink>
        <NavLink to="/users" className="sidebar__link" onClick={onClose}>
          <span className="sidebar__icon" aria-hidden="true">👥</span>
          Usuarios
        </NavLink>
      </nav>

      {/* Presencia en tiempo real: administradores conectados actualmente */}
      <div className="sidebar__presence" aria-live="polite">
        <div className="sidebar__presence-header">
          <span
            className={`sidebar__presence-dot ${connected ? 'sidebar__presence-dot--online' : 'sidebar__presence-dot--offline'}`}
            aria-hidden="true"
          />
          <span className="sidebar__presence-title">{presenceLabel}</span>
        </div>

        {/* Lista visible solo cuando el WebSocket está conectado y hay admins en línea */}
        {connected && onlineAdmins.length > 0 && (
          <ul className="sidebar__presence-list">
            {onlineAdmins.map((admin) => (
              <li key={admin.id} className="sidebar__presence-item" title={admin.email}>
                <span className="sidebar__presence-name">{admin.name}</span>
                {admin.id === currentUser.id && (
                  <span className="sidebar__presence-you">(vos)</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Enlace al perfil del usuario actual: avatar + nombre, siempre abajo del todo */}
      <NavLink to="/profile" className="sidebar__link sidebar__profile" onClick={onClose}>
        {/* Avatar provisorio con la inicial del nombre */}
        <span className="sidebar__avatar" aria-hidden="true">
          {currentUser.name.charAt(0).toUpperCase()}
        </span>
        {currentUser.name}
      </NavLink>

      {/* Botón para cerrar la sesión, debajo del perfil */}
      <button type="button" className="sidebar__link sidebar__logout" onClick={logout}>
        <span className="sidebar__icon" aria-hidden="true">🚪</span>
        Cerrar sesión
      </button>
    </aside>
  );
}

export default Sidebar; // se exporta para usarlo en MainLayout
