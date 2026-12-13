import { useRef, useState } from 'react'; // estado local del formulario y referencia para enfocar el campo si falla la validación
import './CategoryEditForm.css'; // estilos propios del componente
import Button from '../../atoms/Button/Button'; // botones de acción
import FormField from '../../molecules/FormField/FormField'; // etiqueta + control + error
import { normalizeText } from '../../../utils/text'; // compara nombres sin distinguir mayúsculas ni tildes

// Convierte una categoría de la API en los valores del formulario
function toFormValues(category) {
  return {
    name: category.name ?? '', // nombre de la categoría, o texto vacío si falta
  };
}

// Controles previos al envío: devuelve un objeto { campo: mensaje } (vacío si todo está bien).
// Valida que el nombre no esté vacío y que no repita el de otra categoría existente
function validate(values, existingCategories, currentId) {
  const errors = {};
  const trimmed = values.name.trim(); // elimina espacios en blanco al inicio y al final del texto

  if (trimmed === '') {
    errors.name = 'El nombre es obligatorio.';
  } else {
    const normalized = normalizeText(trimmed); // normaliza el texto para comparar sin distinguir mayúsculas ni tildes
    const isDuplicate = existingCategories.some( // busca si existe alguna categoría con el mismo nombre normalizado
      (item) =>
        String(item.id) !== String(currentId ?? '') && // al editar, no compararse con sí misma
        normalizeText(item.name.trim()) === normalized // si el nombre normalizado es igual al nombre normalizado de otra categoría, entonces es un duplicado
    );
    if (isDuplicate) {
      errors.name = 'Ya existe una categoría con ese nombre.';
    }
  }

  return errors;
}

// Arma el body del POST / PUT con el nombre ya recortado
function toPayload(values) {
  return {
    name: values.name.trim(),
  };
}

// Formulario de alta/edición de una categoría (organismo del modelo atómico).
// "onSubmit" recibe el body ya validado; "status" es { type: 'error' | 'success', text } o null
function CategoryEditForm({ category, existingCategories = [], saving, status, onSubmit }) {
  const [values, setValues] = useState(() => toFormValues(category)); // valores que se están editando
  const [errors, setErrors] = useState({}); // mensajes de validación por campo
  const [touched, setTouched] = useState(false); // indica si la persona usuaria ya editó el campo
  const nameInputRef = useRef(null); // permite llevar el foco al campo si falla al guardar

  // Maneja el cambio en el campo de texto
  const handleChange = (e) => {
    const nextValues = { ...values, name: e.target.value }; // actualiza el valor del campo name
    setValues(nextValues); // actualiza el estado de los valores
    setTouched(true); // marca el campo como editado
    // Si había un error visible, se limpia apenas el valor deja de tenerlo
    if (errors.name) {
      setErrors(validate(nextValues, existingCategories, category.id)); // valida el campo
    }
  };

  // Al salir del campo (si fue editado), se valida para dar aviso contextual
  const handleBlur = () => {
    if (!touched) return;
    setErrors(validate(values, existingCategories, category.id));
  };

  // Cancelar: los datos vuelven a su estado original
  const handleCancel = () => {
    setValues(toFormValues(category)); // restablece los valores originales
    setErrors({}); // limpia los errores
    setTouched(false); // marca el campo como no editado
  };

  // Guardar: valida y, si todo está bien, envía los datos
  const handleSubmit = async (e) => {
    e.preventDefault(); // evita que el navegador recargue la página
    const found = validate(values, existingCategories, category.id);
    setErrors(found); // establece los errores
    if (Object.keys(found).length > 0) {
      nameInputRef.current?.focus(); // lleva el foco al campo con error
      return;
    }
    await onSubmit(toPayload(values)); // envía los datos
  };

  return (
    <form className="category-edit-form" onSubmit={handleSubmit} noValidate> {/* noValidate usa la validación propia en lugar de la nativa */}
      <h2>Información</h2>

      <FormField label="Nombre" htmlFor="category-name" error={errors.name}>
        <input
          ref={nameInputRef}
          id="category-name"
          name="name"
          className="form-input"
          type="text"
          required
          aria-invalid={errors.name ? 'true' : 'false'}
          aria-describedby={errors.name ? 'category-name-error' : undefined}
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
        />
      </FormField>

      {/* Resultado del último intento de guardar */}
      {status && (
        <p
          role={status.type === 'error' ? 'alert' : 'status'}
          className={`category-edit-form__status category-edit-form__status--${status.type}`}
        >
          {status.text}
        </p>
      )}

      {/* Cancelar vuelve a los datos originales; Guardar envía los cambios */}
      <div className="category-edit-form__buttons">
        <Button variant="secondary" onClick={handleCancel} disabled={saving}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
      </div>
    </form>
  );
}

export default CategoryEditForm; // se exporta para usarlo en CategoryView y CategoryForm
