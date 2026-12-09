import { useEffect, useState } from 'react'; // estado local y efecto para cargar la categoría
import { useParams, useNavigate } from 'react-router'; // useParams: parámetros de la URL; useNavigate: ir a otra ruta por código
import './CategoryView.css'; // estilos propios de la página
import HeaderActions from '../../../components/atoms/HeaderActions/HeaderActions'; // coloca controles en el Header
import Button from '../../../components/atoms/Button/Button'; // botón de acción
import CategorySummary from '../../../components/molecules/CategorySummary/CategorySummary'; // resumen de la categoría
import CategoryEditForm from '../../../components/organisms/CategoryEditForm/CategoryEditForm'; // formulario de edición
import { getCategory, getCategories, updateCategory, deleteCategory } from '../../../utils/categoriesApi'; // peticiones de categorías
import { describeError } from '../../../utils/errors'; // mensajes de error de la API

// Página CategoryView: resumen de la categoría y formulario para editar su nombre
function CategoryView() {
  const { id } = useParams(); // id tomado de la ruta /categories/:id
  const navigate = useNavigate(); // para volver al listado después de eliminar

  const [loaded, setLoaded] = useState(null); // Resultado de la carga: { id, category, categories } o { id, error }
  const [formVersion, setFormVersion] = useState(0); // al subir, el formulario se reinicia con los datos guardados
  const [saving, setSaving] = useState(false); // true mientras se envía el PUT
  const [saveStatus, setSaveStatus] = useState(null); // { type, text } del último intento de guardar
  const [deleting, setDeleting] = useState(false); // true mientras se envía el DELETE
  const [deleteError, setDeleteError] = useState(null); // mensaje si falló la eliminación

  // Al abrir la página (o cambiar el id) se piden la categoría actual y la lista completa (para validar duplicados)
  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si la página ya se cerró

    Promise.all([getCategory(id), getCategories()]) // carga en paralelo el detalle y el listado completo
      .then(([category, categories]) => {
        if (!cancelled) setLoaded({ id, category, categories });
      })
      .catch((error) => {
        if (!cancelled) setLoaded({ id, error });
      });

    return () => {
      cancelled = true; // limpieza al desmontar
    };
  }, [id]);

  // Datos de ESTA categoría, o null mientras carga (evita mostrar por un instante la categoría anterior)
  const current = loaded?.id === id ? loaded : null;
  const category = current?.category;

  // Guardar: PUT con el nombre; si sale bien, el resumen, la lista para validar duplicados y el formulario se actualizan
  const handleSave = async (payload) => {
    setSaving(true);
    setSaveStatus(null);
    try {
      const updated = await updateCategory(category.id, payload);
      setLoaded({
        ...current,
        category: updated,
        categories: current.categories.map((item) => // reemplaza la categoría editada en la lista de validación
          String(item.id) === String(updated.id) ? updated : item
        ),
      });
      setFormVersion((version) => version + 1); // fuerza al formulario a reiniciarse con los nuevos datos
      setSaveStatus({ type: 'success', text: 'Cambios guardados.' });
    } catch (error) {
      setSaveStatus({ type: 'error', text: describeError(error) });
    } finally {
      setSaving(false);
    }
  };

  // Eliminar: pide confirmación, envía el DELETE y vuelve al listado
  const handleDelete = async () => {
    if (!window.confirm(`¿Eliminar "${category.name}"? Esta acción no se puede deshacer.`)) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteCategory(category.id);
      navigate('/categories');
    } catch (error) {
      setDeleteError(describeError(error));
      setDeleting(false);
    }
  };

  return (
    <section className="categoryview">
      {/* Botón Eliminar en el margen derecho del Header; deshabilitado hasta que la categoría cargue */}
      <HeaderActions>
        <Button onClick={handleDelete} disabled={!category || deleting}>Eliminar</Button>
      </HeaderActions>

      {/* Estados de carga y de error */}
      {!current && <p>Cargando…</p>}
      {current?.error && (
        <p role="alert" className="categoryview__error">
          {current.error.status === 404
            ? 'Categoría no encontrada.'
            : current.error.status === 400
              ? 'El identificador de la categoría no es válido.'
              : describeError(current.error)}
        </p>
      )}
      {deleteError && <p role="alert" className="categoryview__error">{deleteError}</p>}

      {category && (
        <>
          <CategorySummary category={category} />
          {/* "key" reinicia el formulario cuando cambia la categoría o después de guardar */}
          <CategoryEditForm
            key={`${category.id}-${formVersion}`}
            category={category}
            existingCategories={current.categories}
            saving={saving}
            status={saveStatus}
            onSubmit={handleSave}
          />
        </>
      )}
    </section>
  );
}

export default CategoryView; // se exporta para poder importarlo desde App
