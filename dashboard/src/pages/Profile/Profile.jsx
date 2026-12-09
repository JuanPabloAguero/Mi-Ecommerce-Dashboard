import { useEffect, useId, useMemo, useState } from 'react'; // estado local, efecto para el reloj, id accesible y memoización
import './Profile.css'; // estilos propios de la página
import LinkButton from '../../components/atoms/LinkButton/LinkButton'; // botón de navegación
import Button from '../../components/atoms/Button/Button'; // botón de acción
import { useAuth } from '../../context/useAuth'; // usuario en sesión
import { getToken, getTokenExpiration } from '../../utils/tokenStorage'; // vencimiento del JWT
import { formatUserDate, getRoleLabel } from '../../utils/usersApi'; // rol legible y fecha de creación

const LOCALE = 'es-AR'; // configuración regional para formatos de fecha y hora

// Devuelve saludo e ícono según la hora local del día
function getGreeting(date) {
  const hour = date.getHours();
  if (hour >= 6 && hour < 12) return { text: 'Buenos días', icon: '☀️' };
  if (hour >= 12 && hour < 20) return { text: 'Buenas tardes', icon: '🌤️' };
  return { text: 'Buenas noches', icon: '🌙' };
}

// Formatea la fecha larga y pone en mayúscula la primera letra (ej: "Miércoles, 2 de diciembre de 2026")
function formatFullDate(date) {
  const formatted = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'full' }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

// Formatea la hora actual con segundos (ej: "09:05:12")
function formatClock(date) {
  return new Intl.DateTimeFormat(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

// Formatea el tiempo restante de la sesión usando Intl.DurationFormat (con fallback para navegadores antiguos)
function formatRemainingSession(msLeft) {
  if (msLeft <= 0) return 'Por vencer';

  // Descompone los milisegundos restantes en horas, minutos y segundos
  const totalSeconds = Math.floor(msLeft / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  // Si queda más de 1 minuto mostramos horas y minutos; si queda menos de 1 minuto mostramos segundos
  const duration = hours > 0
    ? { hours, minutes }
    : minutes > 0
      ? { minutes, seconds }
      : { seconds };

  if (typeof Intl !== 'undefined' && typeof Intl.DurationFormat === 'function') {
    return new Intl.DurationFormat(LOCALE, { style: 'short' }).format(duration);
  }

  // Fallback simple si el navegador no soporta Intl.DurationFormat
  if (hours > 0) return `${hours} h ${minutes} min`;
  if (minutes > 0) return `${minutes} min ${seconds} s`;
  return `${seconds} s`;
}

// Lee las notas guardadas en localStorage para un usuario concreto
function readNotes(storageKey) {
  try {
    return localStorage.getItem(storageKey) || '';
  } catch {
    return '';
  }
}

// Página Profile: vista personal del usuario en sesión con datos de cuenta, fecha/hora, estado de sesión y notas rápidas
function Profile() {
  const { user } = useAuth(); // usuario autenticado (ProtectedRoute garantiza que existe)
  const notesId = useId(); // id único para asociar <label> y <textarea>

  const [now, setNow] = useState(() => new Date()); // fecha y hora actual, se refresca cada segundo

  // Clave única por usuario para que las notas personales no se mezclen entre cuentas
  const notesKey = `profile_notes_${user?.id ?? 'guest'}`;
  const [notes, setNotes] = useState(() => readNotes(notesKey));

  // Marca de tiempo (ms) en la que expira el JWT actual
  const expiresAt = useMemo(() => {
    if (!user) return 0;
    const token = getToken();
    return token ? getTokenExpiration(token) : 0;
  }, [user]);

  // Actualiza el reloj y el contador de sesión cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer); // limpieza al desmontar
  }, []);

  // Persiste las notas rápidas en localStorage cada vez que cambian
  const handleNotesChange = (event) => {
    const value = event.target.value;
    setNotes(value);
    try {
      localStorage.setItem(notesKey, value);
    } catch {
      // Si el almacenamiento no está disponible, se mantiene solo en memoria
    }
  };

  // Limpia el bloc de notas y borra la entrada en localStorage
  const handleClearNotes = () => {
    setNotes('');
    try {
      localStorage.removeItem(notesKey);
    } catch {
      // Sin acción necesaria si localStorage no está disponible
    }
  };

  if (!user) return null; // respaldo por si se renderiza sin sesión activa

  const greeting = getGreeting(now);
  const initial = (user.name || '?').trim().charAt(0).toUpperCase(); // inicial para el avatar
  const msLeft = expiresAt > 0 ? expiresAt - now.getTime() : 0; // milisegundos hasta el vencimiento del JWT
  const expirationTime = expiresAt > 0
    ? new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit' }).format(new Date(expiresAt))
    : null; // hora legible de vencimiento (ej: "14:30")

  return (
    <section className="profile">
      {/* Bloque 1: Saludo dinámico + avatar + datos de la cuenta + botón Editar */}
      <article className="profile__card profile__hero">
        <div className="profile__identity">
          <span className="profile__avatar" aria-hidden="true">
            {initial}
          </span>

          <div className="profile__identity-info">
            <p className="profile__greeting">
              <span aria-hidden="true">{greeting.icon}</span> {greeting.text},
            </p>
            <h2 className="profile__name">{user.name}</h2>

            <div className="profile__meta">
              <span><strong>#{user.id}</strong> identificador</span>
              <span><strong>{user.email}</strong></span>
              <span className="profile__role">{getRoleLabel(user.role)}</span>
              {user.created_at && (
                <span>Miembro desde <strong>{formatUserDate(user.created_at)}</strong></span>
              )}
            </div>
          </div>
        </div>

        <div className="profile__hero-actions">
          <LinkButton to={`/users/${user.id}`}>Editar mis datos</LinkButton>
        </div>
      </article>

      {/* Bloque 2: Fecha y reloj en vivo + Estado y tiempo restante de la sesión */}
      <div className="profile__grid">
        <article className="profile__card profile__widget">
          <h3 className="profile__widget-title">
            <span aria-hidden="true">📅</span> Fecha y hora
          </h3>
          <time className="profile__clock" dateTime={now.toISOString()}>
            {formatClock(now)}
          </time>
          <p className="profile__date">{formatFullDate(now)}</p>
        </article>

        <article className="profile__card profile__widget">
          <h3 className="profile__widget-title">
            <span aria-hidden="true">🔐</span> Estado de la sesión
          </h3>
          <p className="profile__session-status">
            <span className="profile__status-dot" aria-hidden="true" />
            Sesión activa
          </p>
          <p className="profile__session-remaining">
            Tiempo restante: <strong>{formatRemainingSession(msLeft)}</strong>
          </p>
          {expirationTime && (
            <p className="profile__session-hint">Vence a las {expirationTime} hs</p>
          )}
        </article>
      </div>

      {/* Bloque 3: Notas rápidas personales guardadas en el navegador */}
      <article className="profile__card profile__notes">
        <div className="profile__notes-header">
          <div>
            <label htmlFor={notesId} className="profile__widget-title">
              <span aria-hidden="true">📝</span> Notas rápidas personales
            </label>
            <p className="profile__notes-hint">
              Se guardan automáticamente en este navegador para tu cuenta.
            </p>
          </div>

          {notes.length > 0 && (
            <Button variant="secondary" onClick={handleClearNotes}>
              Limpiar
            </Button>
          )}
        </div>

        <textarea
          id={notesId}
          className="profile__notes-input"
          rows={4}
          value={notes}
          onChange={handleNotesChange}
          placeholder="Anota pendientes del día, recordatorios o tareas rápidas…"
        />
      </article>
    </section>
  );
}

export default Profile; // se exporta para poder importarlo desde App
