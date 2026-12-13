import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../../context/useAuth';
import './Login.css'; // estilos propios de la página

// Pantalla de inicio de sesión (fuera del MainLayout: no muestra Sidebar)
function Login() { 
  const { user, login } = useAuth(); // hook personalizado para obtener el usuario actual y la función de login
  const navigate = useNavigate(); // hook para redirigir al usuario
  const location = useLocation(); // hook para obtener la ubicación actual
  const [email, setEmail] = useState(''); // estado para el email
  const [password, setPassword] = useState(''); // estado para la contraseña
  const [error, setError] = useState(''); // mensaje de error para el usuario
  const [loading, setLoading] = useState(false); // estado que evita enviar el formulario dos veces junto al atributo disabled del botón

  const from = location.state?.from?.pathname || '/home'; // a dónde volver tras el login

  if (user) return <Navigate to={from} replace />; // si ya hay sesión, no tiene sentido ver el login

  // Función que se ejecuta al enviar el formulario
  const handleSubmit = async (e) => {
    e.preventDefault(); // evita que el navegador recargue la página
    setError(''); // limpia el error
    setLoading(true); // activa el loading
    try {
      await login(email, password); // intenta iniciar sesión
      navigate(from, { replace: true }); // replace: el botón Atrás no vuelve al login
    } catch (err) { // si hay un error
      // 401 = credenciales inválidas; 403 = no admin; sin status = servidor caído
      setError(err.status ? err.message : 'No se pudo conectar con el servidor'); // muestra el error
    } finally { // cuando termina el intento
      setLoading(false); // desactiva el loading
    }
  };

  return (
    <form className="login" onSubmit={handleSubmit}>
      <h1>Iniciar sesión</h1>
      {error && <p role="alert" className="login__error">{error}</p>}
      <label className="login__field">Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" /> {/* autoComplete facilita el gestor de contraseñas */}
      </label>
      <label className="login__field">Contraseña
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
      </label>
      <button type="submit" disabled={loading}>{loading ? 'Ingresando…' : 'Ingresar'}</button>
    </form>
  );
}

export default Login;
