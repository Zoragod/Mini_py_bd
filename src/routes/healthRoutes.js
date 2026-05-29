const { Router } = require('express');
const { healthCheck } = require('../controllers/healthController');

const router = Router();

// GET /api/health — Ruta de prueba
router.get('/health', healthCheck);

module.exports = router;
