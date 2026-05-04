const express = require('express');
const router = express.Router();
const { getRestockSuggestions, getProductForecast } = require('../controllers/mlController');
const { authenticate } = require('../middlewares/auth');

router.post('/restock-suggestions', authenticate, getRestockSuggestions);
router.get('/forecast/:productId', authenticate, getProductForecast);

module.exports = router;
