// Traduce un error de la API (o de red) en un mensaje para la persona usuaria
export function describeError(error) {
  if (error instanceof TypeError) return 'No se pudo conectar con el servidor.'; // fetch falló (servidor apagado)
  if (error.status === 401) return 'Tu sesión expiró o no es válida. Vuelve a iniciar sesión.'; // token de auth inválido
  if (error.status === 403) return 'Acceso denegado: se requieren permisos de administrador.'; // usuario autenticado pero sin rol admin
  if (error.details?.length) return `${error.message}: ${error.details.join('. ')}`; // ej: validaciones de la API
  return error.message || 'Ocurrió un error inesperado.'; // respaldo si el error no tiene mensaje ni código conocido
}
