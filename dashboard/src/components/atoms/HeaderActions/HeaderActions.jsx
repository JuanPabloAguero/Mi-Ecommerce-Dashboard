import { createPortal } from 'react-dom'; // renderiza un elemento en otro lugar del DOM
import { useOutletContext } from 'react-router'; // lee lo que MainLayout pasó a través de <Outlet context>

// Muestra sus hijos dentro del espacio de acciones del Header, aunque se declaren dentro de una página.
// Uso: <HeaderActions> ...controles (buscador, botones, etc.)... </HeaderActions>
function HeaderActions({ children }) {
  const { headerSlot } = useOutletContext(); // obtiene la referencia al contenedor del Header donde irán los controles (buscador, botones, etc.)
  // createPortal(queMostrar, dondeMostrarlo): saca "children" del árbol HTML de la página
  // y los dibuja dentro de "headerSlot" (en el Header), manteniendo el estado y eventos de la página
  return headerSlot ? createPortal(children, headerSlot) : null; // si el Header aún no se montó, no renderiza nada
}

export default HeaderActions; // se exporta para usarlo desde las páginas
