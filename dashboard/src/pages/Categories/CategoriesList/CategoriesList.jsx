import { useEffect, useState } from 'react'; // estado local y efecto para cargar las categorías al abrir la página
import './CategoriesList.css'; // estilos propios de la página
import HeaderActions from '../../../components/atoms/HeaderActions/HeaderActions'; // coloca controles en el Header
import LinkButton from '../../../components/atoms/LinkButton/LinkButton'; // botón que navega
import SearchBox from '../../../components/molecules/SearchBox/SearchBox'; // campo de búsqueda
import ListItem from '../../../components/molecules/ListItem/ListItem'; // fila de la lista
import { getCategories } from '../../../utils/categoriesApi'; // GET /api/categories
import { normalizeText } from '../../../utils/text'; // compara textos sin distinguir mayúsculas ni tildes

// Página CategoriesList: listado de categorías con enlace al detalle de cada una
function CategoriesList() {
  const [categories, setCategories] = useState(null); // null mientras carga; después, el array de categorías
  const [error, setError] = useState(false); // true si la API no respondió
  const [search, setSearch] = useState(''); // texto del buscador, con el que se filtra la lista

  // Al abrir la página se piden las categorías a la API
  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si la página ya se cerró

    getCategories()
      .then((data) => { // si la promesa se cumple
        if (!cancelled) setCategories(data); // si no está cancelado, se actualiza el estado con las categorías
      })
      .catch(() => { // si la promesa no se cumple
        if (!cancelled) setError(true); // si no está cancelado, se actualiza el estado para mostrar el error
      });

    return () => {
      cancelled = true; // limpieza al desmontar
    };
  }, []); // se ejecuta solo una vez al montar la página

  const loading = categories === null && !error; // esperando respuesta de la API

  // Filtrado: se recalcula en cada render a partir de las categorías descargadas y del texto buscado
  const query = normalizeText(search.trim()); // texto buscado, sin espacios en los bordes ni tildes
  const filteredCategories = categories
    ? categories.filter(
      (category) =>
        query === '' || // sin texto de búsqueda se muestran todas
        [category.name, category.id].some((field) => // busca coincidencia por nombre o por id
          normalizeText(field).includes(query)
        )
    )
    : null; // todavía no hay categorías

  return (
    <section className="categorieslist">
      {/* Controles del Header: buscador + botón Agregar Categoría (solo ícono en pantallas chicas) */}
      <HeaderActions>
        <SearchBox value={search} onChange={setSearch} placeholder="Buscar categorías" />
        <LinkButton to="/categories/new" icon="+">Agregar Categoría</LinkButton>
      </HeaderActions>

      {/* Estados de la lista: cargando, error o vacía */}
      {loading && <p>Cargando…</p>}
      {error && (
        <p role="alert">No se pudieron cargar las categorías. Verifica que el servidor esté en marcha.</p>
      )}
      {categories && categories.length === 0 && <p>No hay categorías para mostrar.</p>}

      {/* Hay categorías, pero ninguna coincide con la búsqueda */}
      {categories && categories.length > 0 && filteredCategories.length === 0 && (
        <p role="status">No hay categorías que coincidan con “{search.trim()}”.</p>
      )}

      {/* Lista de categorías (ya filtrada): cada fila lleva a /categories/:id */}
      {filteredCategories && filteredCategories.length > 0 && (
        <ul className="categorieslist__list">
          {filteredCategories.map((category) => (
            <li key={category.id}>
              <ListItem
                to={`/categories/${category.id}`}
                title={category.name}
                subtitle={`#${category.id}`}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default CategoriesList; // se exporta para poder importarlo desde App
