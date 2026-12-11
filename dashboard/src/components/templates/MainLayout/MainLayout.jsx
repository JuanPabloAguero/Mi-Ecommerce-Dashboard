import { useState, useEffect, useRef } from 'react'; // estado de apertura, efectos y referencia al Content
import { Outlet, useLocation } from 'react-router'; // Outlet: lugar donde se renderiza la página de la ruta actual; useLocation: URL actual
import Sidebar from '../../organisms/Sidebar/Sidebar'; // menú lateral de navegación
import Header from '../../organisms/Header/Header'; // encabezado del Main Area
import ActivityToast from '../../molecules/ActivityToast/ActivityToast'; // toasts de actividad en tiempo real
import { RealtimeProvider } from '../../../context/RealtimeProvider'; // conexión WebSocket para presencia y actividad
import { getRouteTitle } from '../../../utils/routeTitles'; // título del Header según la ruta
import { useCurrentUser } from '../../../utils/useCurrentUser'; // usuario actual (para el saludo del Home)
import './MainLayout.css'; // estilos propios del layout

// Estructura general de la UI (template): Sidebar + Main Area.
// Las páginas de todas las rutas se cargan dentro del Main Area (en su sección Content)
function MainLayout() {
  // Indica si el Sidebar está abierto; solo tiene efecto visual en pantallas de 1024px o menos
  const [sidebarOpen, setSidebarOpen] = useState(false); // por defecto está cerrado

  // Elemento del Header donde las páginas colocan sus controles (ver HeaderActions).
  // Es un estado (y no un ref) para que el layout se vuelva a renderizar cuando el elemento ya existe
  const [headerSlot, setHeaderSlot] = useState(null); // por defecto es null (no hay controles en el header)

  const { pathname } = useLocation(); // ruta actual (ej: "/products/7")
  const contentRef = useRef(null); // acceso al div de Content para controlar su scroll
  const user = useCurrentUser(); // usuario actual autenticado (o respaldo si no hay sesión)

  // Cierra el Sidebar al presionar Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown); // escucha la tecla Escape en todo el documento
    return () => document.removeEventListener('keydown', handleKeyDown); // limpieza al desmontar
  }, []); // se ejecuta una vez al montar el componente

  // Al cambiar de página, el Content vuelve arriba (si no, conservaría el scroll de la página anterior)
  useEffect(() => {
    contentRef.current?.scrollTo(0, 0); // fuerza el scroll a la parte superior del Content
  }, [pathname]); // se ejecuta cada vez que cambia la ruta

  return (
    // Provee el estado en tiempo real (WS, admins en línea y toasts) a todo el layout
    <RealtimeProvider>
      <div className="layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Fondo oscuro detrás del Sidebar abierto; al hacer clic se cierra */}
        {sidebarOpen && (
          <div className="layout__backdrop" onClick={() => setSidebarOpen(false)} />
        )}

        <main className="main-area">
          {/* Header: fijo arriba, 72px; el botón de menú ahora vive acá adentro */}
          <Header
            title={getRouteTitle(pathname, user)} // título de la ruta actual
            menuOpen={sidebarOpen} // indica si el menú está abierto
            onMenuClick={() => setSidebarOpen(true)} // función que abre el menú
            actionsRef={setHeaderSlot} // guarda el elemento de acciones del Header
          />

          {/* Content: ocupa el resto de la altura y es lo único que scrollea */}
          <div className="content" ref={contentRef}>  {/* ref={contentRef} permite controlar el scroll desde el layout */}
            <Outlet context={{ headerSlot }} /> {/* acá aparece Home, ProductsList, etc.; headerSlot lo usan las páginas con HeaderActions para añadir sus propios elementos al header (como botones, buscador, etc.)*/}
          </div>
        </main>

        {/* Notificaciones flotantes de actividad en vivo */}
        <ActivityToast />
      </div>
    </RealtimeProvider>
  );
}

export default MainLayout; // se exporta para usarlo en App
