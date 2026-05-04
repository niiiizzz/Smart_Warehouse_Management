const productModel = require('../models/productModel');
const notificationModel = require('../models/notificationModel');

const getProducts = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const products = await productModel.findAll({ category, search });
    res.json({ success: true, data: products, count: products.length });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await productModel.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, category, quantity, threshold, price, sku, location, unit } = req.body;
    if (!name || !category || quantity === undefined || threshold === undefined || price === undefined) {
      return res.status(400).json({ success: false, message: 'name, category, quantity, threshold, price are required.' });
    }

    const product = await productModel.create({
      name, category,
      quantity: Number(quantity),
      threshold: Number(threshold),
      price: Number(price),
      sku: sku || `SKU-${Date.now()}`,
      location: location || 'Warehouse A',
      unit: unit || 'units',
      imageUrl: null,
    });

    // Check if immediately low stock
    if (product.quantity <= product.threshold) {
      await notificationModel.create({
        type: 'LOW_STOCK',
        priority: product.quantity === 0 ? 'critical' : 'high',
        title: `Low Stock: ${product.name}`,
        message: `${product.name} has only ${product.quantity} ${product.unit} remaining (threshold: ${product.threshold}).`,
        productId: product.id,
        userId: 'system',
      });
    }

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const updated = await productModel.update(req.params.id, req.body);
    if (!updated) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await productModel.delete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Product not found.' });
    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

const getLowStock = async (req, res, next) => {
  try {
    const products = await productModel.getLowStock();
    res.json({ success: true, data: products, count: products.length });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, getLowStock };
