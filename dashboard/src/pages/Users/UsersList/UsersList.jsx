import { useEffect, useState } from 'react'; // estado local y efecto para cargar los usuarios al abrir la página
import './UsersList.css'; // estilos propios de la página
import HeaderActions from '../../../components/atoms/HeaderActions/HeaderActions'; // coloca controles en el Header
import LinkButton from '../../../components/atoms/LinkButton/LinkButton'; // botón que navega
import SearchBox from '../../../components/molecules/SearchBox/SearchBox'; // campo de búsqueda
import ListItem from '../../../components/molecules/ListItem/ListItem'; // fila de la lista
import { getRoleLabel, getUsers } from '../../../utils/usersApi'; // GET /api/users y etiqueta de rol
import { describeError } from '../../../utils/errors'; // mensajes de error de la API
import { normalizeText } from '../../../utils/text'; // compara textos sin distinguir mayúsculas ni tildes

// Página UsersList: listado de usuarios con ID, nombre, correo y rol, con enlace al detalle de cada uno
function UsersList() {
  const [users, setUsers] = useState(null); // null mientras carga; después, el array de usuarios
  const [error, setError] = useState(null); // mensaje si falló la carga (red, 401, 403, etc.)
  const [search, setSearch] = useState(''); // texto del buscador, con el que se filtra la lista

  // Al abrir la página se piden los usuarios a la API (requiere token de administrador)
  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si la página ya se cerró

    getUsers()
      .then((data) => {
        if (!cancelled) setUsers(data);
      })
      .catch((err) => {
        if (!cancelled) setError(describeError(err));
      });

    return () => {
      cancelled = true; // limpieza al desmontar
    };
  }, []);

  const loading = users === null && !error; // esperando respuesta de la API

  // Filtrado por ID, nombre, correo o rol
  const query = normalizeText(search.trim());
  const filteredUsers = users
    ? users.filter(
      (user) =>
        query === '' ||
        [user.id, user.name, user.email, user.role, getRoleLabel(user.role)].some((field) => // busca por rol técnico o su etiqueta legible
          normalizeText(field).includes(query)
        )
    )
    : null;

  return (
    <section className="userslist">
      {/* Controles del Header: buscador + botón Agregar Usuario (solo ícono en pantallas chicas) */}
      <HeaderActions>
        <SearchBox value={search} onChange={setSearch} placeholder="Buscar usuarios" />
        <LinkButton to="/users/new" icon="+">Agregar Usuario</LinkButton>
      </HeaderActions>

      {/* Estados de la lista: cargando, error o vacía */}
      {loading && <p>Cargando…</p>}
      {error && (
        <p role="alert" className="userslist__error">{error}</p>
      )}
      {users && users.length === 0 && <p>No hay usuarios para mostrar.</p>}

      {/* Hay usuarios, pero ninguno coincide con la búsqueda */}
      {users && users.length > 0 && filteredUsers.length === 0 && (
        <p role="status">No hay usuarios que coincidan con “{search.trim()}”.</p>
      )}

      {/* Lista de usuarios (ya filtrada): cada fila muestra ID, nombre, correo y rol, y lleva a /users/:id */}
      {filteredUsers && filteredUsers.length > 0 && (
        <ul className="userslist__list">
          {filteredUsers.map((user) => (
            <li key={user.id}>
              <ListItem
                to={`/users/${user.id}`}
                title={user.name}
                subtitle={`#${user.id} · ${user.email} · ${getRoleLabel(user.role)}`}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default UsersList; // se exporta para poder importarlo desde App
