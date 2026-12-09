import { formatUserDate, getRoleLabel } from '../../../utils/usersApi'; // etiqueta de rol y fecha legible
import './UserSummary.css'; // estilos propios del componente

// Resumen rápido de un usuario (molécula del modelo atómico):
// avatar inicial, nombre, identificador, correo electrónico, rol y fecha de creación.
// Muestra los datos guardados en la API, no lo que se está escribiendo en el formulario
function UserSummary({ user }) {
  const initial = (user.name || '?').trim().charAt(0).toUpperCase(); // primera letra del nombre para el avatar

  return (
    <div className="user-summary">
      <span className="user-summary__avatar" aria-hidden="true">
        {initial}
      </span>

      <div className="user-summary__info">
        <h2 className="user-summary__name">{user.name}</h2>

        <div className="user-summary__data">
          <span><strong>#{user.id}</strong> identificador</span>
          <span><strong>{user.email}</strong> correo</span>
          <span className="user-summary__role">{getRoleLabel(user.role)}</span>
          <span>Creado el <strong>{formatUserDate(user.created_at)}</strong></span>
        </div>
      </div>
    </div>
  );
}

export default UserSummary; // se exporta para usarlo en UserView
