const express = require('express');
const router = express.Router();
const { getDashboardMetrics, getDemandTrends, getInventoryLevels } = require('../controllers/analyticsController');
const { authenticate } = require('../middlewares/auth');

router.get('/metrics', authenticate, getDashboardMetrics);
router.get('/demand', authenticate, getDemandTrends);
router.get('/inventory-levels', authenticate, getInventoryLevels);

module.exports = router;
