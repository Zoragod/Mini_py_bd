/**
 * Middleware centralizado de manejo de errores.
 * Captura cualquier error y responde con JSON consistente.
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ Error:', err.message);

  // Errores de Prisma
  if (err.code === 'P2002') {
    return res.status(409).json({
      status: 'error',
      message: 'Ya existe un registro con ese valor único.',
      field: err.meta?.target?.[0] || 'unknown',
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      status: 'error',
      message: 'Registro no encontrado.',
    });
  }

  // Error genérico
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Error interno del servidor.',
  });
};

module.exports = errorHandler;
