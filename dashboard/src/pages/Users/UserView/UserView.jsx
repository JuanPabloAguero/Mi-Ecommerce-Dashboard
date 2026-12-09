import { useEffect, useState } from 'react'; // estado local y efecto para cargar el usuario
import { useParams, useNavigate } from 'react-router'; // useParams: parámetros de la URL; useNavigate: ir a otra ruta por código
import './UserView.css'; // estilos propios de la página
import HeaderActions from '../../../components/atoms/HeaderActions/HeaderActions'; // coloca controles en el Header
import Button from '../../../components/atoms/Button/Button'; // botón de acción
import UserSummary from '../../../components/molecules/UserSummary/UserSummary'; // resumen del usuario
import UserEditForm from '../../../components/organisms/UserEditForm/UserEditForm'; // formulario de edición
import { getUser, getUsers, updateUser, deleteUser } from '../../../utils/usersApi'; // peticiones de usuarios
import { describeError } from '../../../utils/errors'; // mensajes de error de la API

// Página UserView: muestra todos los datos de un usuario y permite modificar nombre, correo y rol
function UserView() {
  const { id } = useParams(); // id tomado de la ruta /users/:id
  const navigate = useNavigate(); // para volver al listado después de eliminar

  const [loaded, setLoaded] = useState(null); // Resultado de la carga: { id, user, users } o { id, error }
  const [formVersion, setFormVersion] = useState(0); // al subir, el formulario se reinicia con los datos guardados
  const [saving, setSaving] = useState(false); // true mientras se envía el PUT
  const [saveStatus, setSaveStatus] = useState(null); // { type, text } del último intento de guardar
  const [deleting, setDeleting] = useState(false); // true mientras se envía el DELETE
  const [deleteError, setDeleteError] = useState(null); // mensaje si falló la eliminación

  // Al abrir la página (o cambiar el id) se piden el usuario actual y la lista completa (para validar emails repetidos y último admin)
  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si la página ya se cerró

    Promise.all([getUser(id), getUsers()]) // carga en paralelo el detalle del usuario y el listado completo
      .then(([user, users]) => {
        if (!cancelled) setLoaded({ id, user, users });
      })
      .catch((error) => {
        if (!cancelled) setLoaded({ id, error });
      });

    return () => {
      cancelled = true; // limpieza al desmontar
    };
  }, [id]); // Se ejecuta cuando cambia el id

  // Datos de ESTE usuario, o null mientras carga (evita mostrar por un instante el usuario anterior)
  const current = loaded?.id === id ? loaded : null; // Si el id de loaded es igual al id de la ruta, se muestra el usuario, si no, se muestra null
  const user = current?.user; // Se obtiene el usuario

  // Guardar: PUT con nombre, correo y rol; si sale bien, se actualizan el resumen, la lista de referencia y el formulario
  const handleSave = async (payload) => {
    setSaving(true); // true mientras se envía el PUT
    setSaveStatus(null); // null al inicio
    try {
      const updated = await updateUser(user.id, payload); // Actualiza el usuario con los datos del payload
      setLoaded({
        ...current,
        user: updated, // Actualiza el usuario
        users: current.users.map((item) => // Actualiza la lista de usuarios
          String(item.id) === String(updated.id) ? updated : item // Si el id del item es igual al id del usuario actualizado, se actualiza, si no, se deja como está
        ),
      });
      setFormVersion((version) => version + 1); // fuerza al formulario a reiniciarse con los nuevos datos
      setSaveStatus({ type: 'success', text: 'Cambios guardados.' }); // Muestra mensaje de éxito
    } catch (error) {
      setSaveStatus({ type: 'error', text: describeError(error) }); // Muestra mensaje de error
    } finally {
      setSaving(false); // false al finalizar
    }
  };

  // Eliminar: pide confirmación, envía el DELETE y vuelve al listado
  const handleDelete = async () => {
    if (!window.confirm(`¿Eliminar a "${user.name}" (${user.email})? Esta acción no se puede deshacer.`)) return; // Confirma la eliminación
    setDeleting(true); // true mientras se envía el DELETE
    setDeleteError(null); // null al inicio
    try {
      await deleteUser(user.id); // Envía el DELETE
      navigate('/users'); // Vuelve al listado
    } catch (error) {
      setDeleteError(describeError(error)); // Muestra mensaje de error
      setDeleting(false); // false al finalizar
    }
  };

  return (
    <section className="userview">
      {/* Botón Eliminar en el margen derecho del Header; deshabilitado hasta que el usuario cargue */}
      <HeaderActions>
        <Button onClick={handleDelete} disabled={!user || deleting}>Eliminar</Button>
      </HeaderActions>

      {/* Estados de carga y de error */}
      {!current && <p>Cargando…</p>}
      {current?.error && (
        <p role="alert" className="userview__error"> {/* mensajes específicos para 404 (no existe) y 400 (id inválido) */}
          {current.error.status === 404
            ? 'Usuario no encontrado.'
            : current.error.status === 400
              ? 'El identificador del usuario no es válido.'
              : describeError(current.error)}
        </p>
      )}
      {deleteError && <p role="alert" className="userview__error">{deleteError}</p>}

      {user && (
        <>
          <UserSummary user={user} />
          {/* "key" reinicia el formulario cuando cambia el usuario o después de guardar */}
          <UserEditForm
            key={`${user.id}-${formVersion}`}
            user={user}
            existingUsers={current.users}
            requirePassword={false}
            saving={saving}
            status={saveStatus}
            onSubmit={handleSave}
          />
        </>
      )}
    </section>
  );
}

export default UserView; // se exporta para poder importarlo desde App
