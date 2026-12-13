import { useEffect, useState } from 'react'; // estado local y efecto para cargar el producto
import { useParams, useNavigate } from 'react-router'; // useParams: parámetros de la URL; useNavigate: ir a otra ruta por código
import './ProductView.css'; // estilos propios de la página
import HeaderActions from '../../../components/atoms/HeaderActions/HeaderActions'; // coloca controles en el Header
import Button from '../../../components/atoms/Button/Button'; // botón de acción
import ProductSummary from '../../../components/molecules/ProductSummary/ProductSummary'; // resumen del producto
import ProductEditForm from '../../../components/organisms/ProductEditForm/ProductEditForm'; // formulario de edición
import { getProduct, updateProduct, deleteProduct } from '../../../utils/productsApi'; // peticiones de productos
import { getCategories } from '../../../utils/categoriesApi'; // categorías para la lista desplegable
import { describeError } from '../../../utils/errors'; // mensajes de error de la API (compartido con ProductForm)

// Página ProductView: resumen del producto y formulario para editarlo
function ProductView() {
  const { id } = useParams(); // id tomado de la ruta /products/:id
  const navigate = useNavigate(); // para volver al listado después de eliminar

  const [loaded, setLoaded] = useState(null); // Resultado de la carga: { id, product, categories } o { id, error }; se guarda junto con el id al que pertenece
  const [formVersion, setFormVersion] = useState(0); // al subir, el formulario se reinicia con los datos guardados
  const [saving, setSaving] = useState(false); // true mientras se envía el PUT
  const [saveStatus, setSaveStatus] = useState(null); // { type, text } del último intento de guardar
  const [deleting, setDeleting] = useState(false); // true mientras se envía el DELETE
  const [deleteError, setDeleteError] = useState(null); // mensaje si falló la eliminación

  // Al abrir la página (o cambiar el id) se piden el producto y las categorías a la API
  useEffect(() => {
    let cancelled = false; // evita actualizar el estado si la página ya se cerró

    Promise.all([getProduct(id), getCategories()]) // usa Promise.all para esperar ambas peticiones
      .then(([product, categories]) => { // cuando ambas terminan bien
        if (!cancelled) setLoaded({ id, product, categories }); // actualiza el estado con los datos
      })
      .catch((error) => { // si alguna falla
        if (!cancelled) setLoaded({ id, error }); // guarda el error
      });

    return () => {
      cancelled = true; // limpieza al desmontar
    };
  }, [id]); //se ejecuta solo cuando cambia el id

  // Verifica que lo cargado corresponda al "id" actual de la URL; si no coincide (aún está cargando), devuelve null para no mostrar el producto anterior
  const current = loaded?.id === id ? loaded : null;
  const product = current?.product; // extrae los datos del producto si ya cargó, o undefined si sigue cargando

  // Guardar: PUT con todos los atributos; si sale bien, el resumen y el formulario muestran los datos nuevos
  const handleSave = async (payload) => { // payload es el objeto con los datos del producto que se envían al PUT
    setSaving(true); // mientras se envía el PUT
    setSaveStatus(null); // mensaje de error eliminado
    try { // intenta guardar el producto
      const updated = await updateProduct(product.id, payload); // actualiza el producto
      setLoaded({ ...current, product: updated }); // actualiza el estado con los datos actualizados
      setFormVersion((version) => version + 1); // fuerza al formulario a reiniciarse con los nuevos datos
      setSaveStatus({ type: 'success', text: 'Cambios guardados.' }); // mensaje de éxito
    } catch (error) { // si falla
      setSaveStatus({ type: 'error', text: describeError(error) }); // muestra el error
    } finally {
      setSaving(false); // deja de mostrar el loading
    }
  };

  // Eliminar: pide confirmación, envía el DELETE y vuelve al listado
  const handleDelete = async () => {
    if (!window.confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) return; // confirma la eliminación
    setDeleting(true); // mientras se envía el DELETE
    setDeleteError(null); // mensaje de error eliminado
    try { // intenta eliminar el producto
      await deleteProduct(product.id); // elimina el producto
      navigate('/products'); // vuelve al listado
    } catch (error) { // si falla
      setDeleteError(describeError(error)); // muestra el error, por ej: 404 Not Found, 400 Bad Request, 401 Unauthorized, 500 Internal Server Error, etc.
      setDeleting(false); // deja de mostrar el loading
    }
  };

  return (
    <section className="productview">
      {/* Botón Eliminar en el margen derecho del Header; deshabilitado hasta que el producto cargue */}
      <HeaderActions>
        <Button onClick={handleDelete} disabled={!product || deleting}>Eliminar</Button>
      </HeaderActions>

      {/* Estados de carga y de error */}
      {!current && <p>Cargando…</p>}
      {current?.error && (
        <p role="alert" className="productview__error"> {/* mensajes específicos para 404 (no existe) y 400 (id inválido) */}
          {current.error.status === 404
            ? 'Producto no encontrado.'
            : current.error.status === 400
              ? 'El identificador del producto no es válido.'
              : describeError(current.error)}
        </p>
      )}
      {deleteError && <p role="alert" className="productview__error">{deleteError}</p>}

      {product && (
        <>
          <ProductSummary product={product} />
          {/* "key" reinicia el formulario cuando cambia el producto o después de guardar */}
          <ProductEditForm
            key={`${product.id}-${formVersion}`}
            product={product}
            categories={current.categories}
            saving={saving}
            status={saveStatus}
            onSubmit={handleSave}
          />
        </>
      )}
    </section>
  );
}

export default ProductView; // se exporta para poder importarlo desde App
