import { useEffect, useState } from 'react'; // estado local y efecto para cargar las categorías existentes
import { useNavigate } from 'react-router'; // useNavigate: ir a otra ruta por código
import './CategoryForm.css'; // estilos propios de la página
import CategoryEditForm from '../../../components/organisms/CategoryEditForm/CategoryEditForm'; // mismo formulario que en CategoryView
import { createCategory, getCategories } from '../../../utils/categoriesApi'; // POST y GET de categorías
import { describeError } from '../../../utils/errors'; // mensajes de error de la API

// Categoría vacía: valor inicial del formulario de alta
const emptyCategory = {
  name: '',
};

// Página CategoryForm: alta de una nueva categoría (ruta /categories/new)
function CategoryForm() {
  const navigate = useNavigate(); // para ir al detalle de la categoría una vez creada

  const [categories, setCategories] = useState(null); // categorías existentes para validar nombres repetidos
  const [loadError, setLoadError] = useState(null); // mensaje si no se pudieron cargar las categorías
  const [saving, setSaving] = useState(false); // true mientras se envía el POST
  const [saveStatus, setSaveStatus] = useState(null); // { type, text } del último intento de guardar

  // Al abrir la página se piden las categorías existentes a la API para validar duplicados
  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si la página ya se cerró

    getCategories()
      .then((data) => {
        if (!cancelled) setCategories(data);
      })
      .catch((error) => {
        if (!cancelled) setLoadError(describeError(error));
      });

    return () => {
      cancelled = true; // limpieza al desmontar
    };
  }, []);

  // Guardar: POST con el nombre; si sale bien, se abre la página de la categoría creada
  const handleSave = async (payload) => {
    setSaving(true);
    setSaveStatus(null);
    try {
      const created = await createCategory(payload); // la API devuelve la categoría con su id
      navigate(`/categories/${created.id}`); // redirige al detalle de la categoría recién creada
    } catch (error) {
      setSaveStatus({ type: 'error', text: describeError(error) });
      setSaving(false); // solo se reactiva el botón si falló (si salió bien, la página se cierra)
    }
  };

  return (
    <section className="categoryform">
      {loadError && <p role="alert" className="categoryform__error">{loadError}</p>}
      {!categories && !loadError && <p>Cargando…</p>}

      {/* El formulario se muestra cuando ya se cargaron las categorías existentes para validar duplicados */}
      {categories && (
        <CategoryEditForm
          category={emptyCategory}
          existingCategories={categories}
          saving={saving}
          status={saveStatus}
          onSubmit={handleSave}
        />
      )}
    </section>
  );
}

export default CategoryForm; // se exporta para poder importarlo desde App
