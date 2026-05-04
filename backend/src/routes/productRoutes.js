const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getLowStock } = require('../controllers/productController');
const { authenticate, authorize } = require('../middlewares/auth');

router.get('/', authenticate, getProducts);
router.get('/low-stock', authenticate, getLowStock);
router.get('/:id', authenticate, getProductById);
router.post('/', authenticate, createProduct);
router.put('/:id', authenticate, updateProduct);
router.delete('/:id', authenticate, authorize('admin'), deleteProduct);

module.exports = router;
