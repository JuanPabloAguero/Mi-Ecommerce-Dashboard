import './CategorySummary.css'; // estilos propios del componente

// Resumen rápido de una categoría (molécula del modelo atómico): nombre e identificador.
// Muestra los datos guardados en la API, no lo que se está escribiendo en el formulario
function CategorySummary({ category }) {
  return (
    <div className="category-summary">
      <div className="category-summary__info">
        <h2 className="category-summary__name">{category.name}</h2>

        <div className="category-summary__data">
          <span><strong>#{category.id}</strong> identificador</span>
        </div>
      </div>
    </div>
  );
}

export default CategorySummary; // se exporta para usarlo en CategoryView
