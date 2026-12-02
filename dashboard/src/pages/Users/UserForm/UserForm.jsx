import { useEffect, useState } from 'react'; // estado local y efecto para cargar los usuarios existentes
import { useNavigate } from 'react-router'; // useNavigate: ir a otra ruta por código
import './UserForm.css'; // estilos propios de la página
import UserEditForm from '../../../components/organisms/UserEditForm/UserEditForm'; // mismo formulario que en UserView (con contraseña en modo alta)
import { createUser, getUsers } from '../../../utils/usersApi'; // POST y GET de usuarios
import { describeError } from '../../../utils/errors'; // mensajes de error de la API

// Usuario vacío: valor inicial del formulario de alta
const emptyUser = {
  name: '',
  email: '',
  role: 'consumer',
};

// Página UserForm: alta de un nuevo usuario (ruta /users/new)
function UserForm() {
  const navigate = useNavigate(); // para ir al detalle del usuario una vez creado

  const [users, setUsers] = useState(null); // usuarios existentes para validar correos repetidos
  const [loadError, setLoadError] = useState(null); // mensaje si no se pudieron cargar los usuarios
  const [saving, setSaving] = useState(false); // true mientras se envía el POST
  const [saveStatus, setSaveStatus] = useState(null); // { type, text } del último intento de guardar

  // Al abrir la página se piden los usuarios existentes a la API para validar correos duplicados
  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si la página ya se cerró

    getUsers()
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(describeError(error));
      });

    return () => {
      cancelled = true; // limpieza al desmontar
    };
  }, []);

  // Guardar: POST con nombre, correo, contraseña y rol; si sale bien, se abre la página del usuario creado
  const handleSave = async (payload) => {
    setSaving(true); // true mientras se envía el POST
    setSaveStatus(null); // null al inicio
    try {
      const created = await createUser(payload); // la API devuelve el usuario con su id y created_at
      navigate(`/users/${created.id}`); // Navega al detalle del usuario creado
    } catch (error) {
      setSaveStatus({ type: 'error', text: describeError(error) }); // Muestra mensaje de error
      setSaving(false); // solo se reactiva el botón si falló (si salió bien, la página se cierra)
    }
  };

  return (
    <section className="userform">
      {loadError && <p role="alert" className="userform__error">{loadError}</p>}
      {!users && !loadError && <p>Cargando…</p>}

      {/* El formulario se muestra cuando ya se cargaron los usuarios existentes para validar correos duplicados */}
      {users && (
        <UserEditForm
          user={emptyUser}
          existingUsers={users}
          requirePassword
          saving={saving}
          status={saveStatus}
          onSubmit={handleSave}
        />
      )}
    </section>
  );
}

export default UserForm; // se exporta para poder importarlo desde App
