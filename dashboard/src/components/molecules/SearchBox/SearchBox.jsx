import { useState, useEffect, useRef } from 'react'; // hooks: estado, efecto secundario y referencia al DOM
import './SearchBox.css'; // estilos propios del componente

// Campo de búsqueda (molécula del modelo atómico).
// En pantallas chicas se muestra como un botón con lupa; al tocarlo se expande y ocupa todo el Header.
function SearchBox({ value, onChange, placeholder = 'Buscar' }) {
  // Controla si el buscador está expandido (solo tiene efecto visual en pantallas chicas)
  const [expanded, setExpanded] = useState(false);

  // Guarda la referencia al <input> real del DOM para poder enfocarlo con .focus()
  const inputRef = useRef(null);

  // Se ejecuta después de renderizar, cada vez que cambia "expanded":
  // si se acaba de expandir, pone el cursor dentro del <input> listo para escribir
  useEffect(() => {
    if (expanded) inputRef.current?.focus();
  }, [expanded]);

  // Cierra la búsqueda expandida y limpia el texto para que no quede un filtro activo oculto
  const closeSearch = () => {
    onChange('');
    setExpanded(false);
  };

  return (
    // Si expanded es true, agrega la clase que muestra el campo expandido en pantallas chicas
    <div className={`search-box ${expanded ? 'search-box--expanded' : ''}`}>
      {/* Botón lupa: solo visible en pantallas chicas cuando el buscador está cerrado */}
      <button
        type="button"
        className="search-box__toggle"
        aria-label="Abrir búsqueda"
        onClick={() => setExpanded(true)} // al tocarlo, expande el buscador y dispara el useEffect
      >
        🔍
      </button>

      {/* Contenedor del campo: siempre visible en pantallas grandes; en chicas solo cuando está expandido */}
      <div className="search-box__field">
        {/* Botón para cerrar la búsqueda expandida (solo visible en pantallas chicas) */}
        <button
          type="button"
          className="search-box__close"
          aria-label="Cerrar búsqueda"
          onClick={closeSearch}
        >
          ✕
        </button>

        <div className="search-box__input-wrap">
          <input
            ref={inputRef} // conecta este <input> con inputRef.current
            className="search-box__input"
            type="search"
            placeholder={placeholder}
            aria-label={placeholder}
            value={value} // valor controlado por el componente padre
            onChange={(e) => onChange(e.target.value)} // avisa al padre cada vez que cambia el texto
            onKeyDown={(e) => e.key === 'Escape' && closeSearch()} // la tecla Escape cierra y limpia la búsqueda
          />
          <span className="search-box__icon" aria-hidden="true">🔍</span> {/* ícono decorativo */}
        </div>
      </div>
    </div>
  );
}

export default SearchBox; // se exporta para usarlo en las páginas de listado
