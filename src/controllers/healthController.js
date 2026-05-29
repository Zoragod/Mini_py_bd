/**
 * Controlador de salud del servidor.
 * Retorna el estado actual del servicio.
 */
const healthCheck = (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'Servidor funcionando correctamente',
    timestamp: new Date().toISOString(),
  });
};

module.exports = { healthCheck };
