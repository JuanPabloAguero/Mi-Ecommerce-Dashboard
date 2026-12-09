import { useRef, useState } from 'react'; // estado local del formulario y referencias para enfocar el primer campo con error
import './UserEditForm.css'; // estilos propios del componente
import Button from '../../atoms/Button/Button'; // botones de acción
import FormField from '../../molecules/FormField/FormField'; // etiqueta + control + error
import { USER_ROLES } from '../../../utils/usersApi'; // roles válidos: consumer / admin

// Constantes alineadas con las reglas de validación del backend (src/services/userService.js)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Valida que el email sea correcto
const SPECIAL_CHAR_REGEX = /[!@#$%^&*(),.?"':{}|<>]/; // Valida que la contraseña tenga caracteres especiales
const VALID_ROLES = USER_ROLES.map((item) => item.value); // Roles válidos: consumer / admin
const MAX_NAME_LENGTH = 100; // Longitud máxima del nombre
const BASE_FORBIDDEN_PASSWORDS = ['password', '1234', 'qwerty', 'miecommerce']; // Contraseñas prohibidas

// Convierte un usuario de la API en los valores editables del formulario
function toFormValues(user) {
  return {
    name: user.name ?? '',
    email: user.email ?? '',
    password: '',
    role: user.role ?? 'consumer',
  };
}

// Reglas de contraseña segura del backend (usadas solo en el alta de usuario)
function validatePassword(password, { name = '', email = '' } = {}) {
  if (!password.trim()) {
    return 'El campo Contraseña es obligatorio.';
  }
  if (password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres.';
  }
  if (!/[a-zA-Z]/.test(password)) {
    return 'La contraseña debe incluir al menos una letra.';
  }
  if (!/[0-9]/.test(password)) {
    return 'La contraseña debe incluir al menos un número.';
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return 'La contraseña debe incluir al menos un carácter especial.';
  }

  const lowerPass = password.toLowerCase(); // Convierte la contraseña a minúsculas
  const firstWord = name.trim().split(/\s+/)[0]; // Obtiene la primera palabra del nombre
  const forbiddenStrings = firstWord
    ? [...BASE_FORBIDDEN_PASSWORDS, firstWord.toLowerCase()]
    : BASE_FORBIDDEN_PASSWORDS; // Combina las palabras prohibidas con las comunes

  for (const forbidden of forbiddenStrings) {
    if (forbidden && lowerPass.includes(forbidden)) {
      return `La contraseña no debe contener la cadena prohibida: "${forbidden}".`;
    }
  }

  if (email && lowerPass === email) {
    return 'La contraseña no puede ser igual al correo electrónico.';
  }

  return null;
}

// Controles previos al envío: devuelve un objeto { campo: mensaje } (vacío si todo está bien).
// Replica las reglas del backend (userService.js) para dar feedback inmediato antes de enviar
function validate(values, { existingUsers, currentUser, requirePassword }) {
  const errors = {};
  const trimmedName = values.name.trim();
  const cleanEmail = values.email.trim().toLowerCase();

  // Validación del nombre
  if (trimmedName === '') {
    errors.name = 'El campo Nombre es obligatorio.';
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `El nombre no puede superar los ${MAX_NAME_LENGTH} caracteres.`;
  }

  // Validación del correo electrónico y duplicados
  if (cleanEmail === '') {
    errors.email = 'El campo Email es obligatorio.';
  } else if (!EMAIL_REGEX.test(cleanEmail)) {
    errors.email = 'El email ingresado no es válido.';
  } else {
    const isDuplicate = existingUsers.some(
      (item) =>
        String(item.id) !== String(currentUser.id ?? '') && // Si el email es el mismo, no se considera duplicado
        String(item.email ?? '').trim().toLowerCase() === cleanEmail // Comprueba si el email existe
    );
    if (isDuplicate) {
      errors.email = 'Ya existe una cuenta con ese email.';
    }
  }

  // Validación del rol y protección del último administrador activo
  if (!VALID_ROLES.includes(values.role)) {
    errors.role = 'El rol debe ser Consumidor o Administrador.';
  } else if (
    !requirePassword &&
    currentUser.role === 'admin' &&
    values.role !== 'admin' &&
    existingUsers.filter((item) => item.role === 'admin').length <= 1
  ) {
    errors.role = 'No se puede quitar el rol de administrador al único administrador activo del sistema.';
  }

  // En el alta se valida contraseña; en la edición no se permite modificarla
  if (requirePassword) {
    const passwordError = validatePassword(values.password, {
      name: trimmedName,
      email: cleanEmail,
    });
    if (passwordError) {
      errors.password = passwordError;
    }
  }

  return errors;
}

// Arma el body del POST (con contraseña) o del PUT (solo nombre, correo y rol)
function toPayload(values, requirePassword) {
  const payload = {
    name: values.name.trim(),
    email: values.email.trim().toLowerCase(),
    role: values.role,
  };

  if (requirePassword) {
    payload.password = values.password;
  }

  return payload;
}

// Formulario de alta/edición de un usuario (organismo del modelo atómico).
// "requirePassword": true en el alta (/users/new), false en la edición (/users/:id).
// "onSubmit" recibe el body ya validado; "status" es { type: 'error' | 'success', text } o null
function UserEditForm({
  user,
  existingUsers = [],
  requirePassword = false,
  saving,
  status,
  onSubmit,
}) {
  const [values, setValues] = useState(() => toFormValues(user)); // valores que se están editando
  const [errors, setErrors] = useState({}); // mensajes de validación por campo
  const [touched, setTouched] = useState({}); // campos que ya fueron editados por la persona usuaria

  const nameInputRef = useRef(null); // Referencia al campo Nombre
  const emailInputRef = useRef(null); // Referencia al campo Email
  const passwordInputRef = useRef(null); // Referencia al campo Contraseña
  const roleSelectRef = useRef(null); // Referencia al campo Rol

  // Ejecuta la validación
  const runValidation = (nextValues) =>
    validate(nextValues, { existingUsers, currentUser: user, requirePassword });

  // Actualiza un campo y revalida los campos que ya mostraban error
  const handleChange = (field, value) => {
    const nextValues = { ...values, [field]: value }; // Actualiza el campo
    setValues(nextValues); // Actualiza el estado
    setTouched((prev) => ({ ...prev, [field]: true })); // Marca el campo como editado

    if (Object.keys(errors).length > 0) {
      const nextFound = runValidation(nextValues);
      // Solo actualiza los campos que ya mostraban error para no adelantar errores nuevos
      setErrors((prev) => {
        const updated = {};
        for (const key of Object.keys(prev)) {
          if (nextFound[key]) updated[key] = nextFound[key];
        }
        return updated;
      });
    }
  };

  // Al salir de un campo editado se valida solo ese campo para dar aviso contextual
  const handleBlur = (field) => {
    if (!touched[field]) return; // Si el campo no fue editado, no se valida
    const found = runValidation(values); // Ejecuta la validación
    setErrors((prev) => {
      const updated = { ...prev }; // Objeto que almacenará los errores actualizados
      if (found[field]) {
        updated[field] = found[field]; // Si el campo tiene error, se agrega al objeto
      } else {
        delete updated[field]; // Si el campo no tiene error, se elimina del objeto
      }
      return updated; // Devuelve los errores actualizados
    });
  };

  // Cancelar: los datos vuelven a su estado original
  const handleCancel = () => {
    setValues(toFormValues(user));
    setErrors({});
    setTouched({});
  };

  // Guardar: valida todos los campos y, si todo está bien, envía los datos
  const handleSubmit = async (e) => {
    e.preventDefault(); // evita que el navegador recargue la página
    const found = runValidation(values);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      // Lleva el foco al primer campo con error en orden visual
      if (found.name) nameInputRef.current?.focus();
      else if (found.email) emailInputRef.current?.focus();
      else if (found.password) passwordInputRef.current?.focus();
      else if (found.role) roleSelectRef.current?.focus();
      return;
    }

    await onSubmit(toPayload(values, requirePassword)); // Envía los datos validados
  };

  return (
    <form className="user-edit-form" onSubmit={handleSubmit} noValidate>
      <h2>Información</h2>

      <FormField label="Nombre" htmlFor="user-name" error={errors.name}>
        <input
          ref={nameInputRef}
          id="user-name"
          name="name"
          className="form-input"
          type="text"
          maxLength={MAX_NAME_LENGTH}
          required
          aria-invalid={errors.name ? 'true' : 'false'}
          aria-describedby={errors.name ? 'user-name-error' : undefined}
          value={values.name}
          onChange={(e) => handleChange('name', e.target.value)}
          onBlur={() => handleBlur('name')}
        />
      </FormField>

      <FormField label="Correo electrónico" htmlFor="user-email" error={errors.email}>
        <input
          ref={emailInputRef}
          id="user-email"
          name="email"
          className="form-input"
          type="email"
          required
          aria-invalid={errors.email ? 'true' : 'false'}
          aria-describedby={errors.email ? 'user-email-error' : undefined}
          value={values.email}
          onChange={(e) => handleChange('email', e.target.value)}
          onBlur={() => handleBlur('email')}
        />
      </FormField>

      {/* La contraseña solo se solicita al crear un usuario; en la edición no se modifica */}
      {requirePassword && (
        <FormField label="Contraseña" htmlFor="user-password" error={errors.password}>
          <input
            ref={passwordInputRef}
            id="user-password"
            name="password"
            className="form-input"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={errors.password ? 'true' : 'false'}
            // Enlaza siempre la pista y, si hay error, también el mensaje de validación
            aria-describedby={
              errors.password ? 'user-password-error user-password-hint' : 'user-password-hint'
            }
            value={values.password}
            onChange={(e) => handleChange('password', e.target.value)}
            onBlur={() => handleBlur('password')}
          />
          <p id="user-password-hint" className="user-edit-form__hint">
            Mínimo 8 caracteres, una letra, un número y un carácter especial. No puede coincidir con el correo ni contener el nombre.
          </p>
        </FormField>
      )}

      <FormField label="Rol" htmlFor="user-role" error={errors.role}>
        <select
          ref={roleSelectRef}
          id="user-role"
          name="role"
          className="form-input"
          aria-invalid={errors.role ? 'true' : 'false'}
          aria-describedby={errors.role ? 'user-role-error' : undefined}
          value={values.role}
          onChange={(e) => handleChange('role', e.target.value)}
          onBlur={() => handleBlur('role')}
        >
          {USER_ROLES.map((roleOption) => (
            <option key={roleOption.value} value={roleOption.value}>
              {roleOption.label}
            </option>
          ))}
        </select>
      </FormField>

      {/* Resultado del último intento de guardar */}
      {status && (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`user-edit-form__status user-edit-form__status--${status.type}`}
        >
          {status.text}
        </p>
      )}

      {/* Cancelar vuelve a los datos originales; Guardar envía los cambios */}
      <div className="user-edit-form__buttons">
        <Button variant="secondary" onClick={handleCancel} disabled={saving}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
      </div>
    </form>
  );
}

export default UserEditForm; // se exporta para usarlo en UserView y UserForm
