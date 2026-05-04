const orderModel = require('../models/orderModel');
const productModel = require('../models/productModel');
const notificationModel = require('../models/notificationModel');

const createOrder = async (req, res, next) => {
  try {
    const { type, items, notes } = req.body;

    if (!type || !items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'type and items[] are required.' });
    }
    if (!['IN', 'OUT'].includes(type)) {
      return res.status(400).json({ success: false, message: 'type must be IN or OUT.' });
    }

    // Validate items and check stock for outbound
    const enrichedItems = [];
    for (const item of items) {
      const product = await productModel.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.productId} not found.` });
      }
      if (type === 'OUT' && product.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.quantity}, Requested: ${item.quantity}`,
        });
      }
      enrichedItems.push({ ...item, productName: product.name, unitPrice: product.price });
    }

    // Create order
    const totalValue = enrichedItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
    const order = await orderModel.create({
      type,
      items: enrichedItems,
      notes: notes || '',
      createdBy: req.user.id,
      createdByName: req.user.name,
      totalValue,
      status: 'completed', // Auto-complete for now
    });

    // Update inventory
    for (const item of enrichedItems) {
      const product = await productModel.findById(item.productId);
      const newQty = type === 'IN'
        ? product.quantity + item.quantity
        : product.quantity - item.quantity;

      await productModel.update(item.productId, { quantity: newQty });

      // Trigger low stock notification if needed
      if (newQty <= product.threshold) {
        // Check if a recent notification already exists (simple guard)
        await notificationModel.create({
          type: newQty === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
          priority: newQty === 0 ? 'critical' : 'high',
          title: newQty === 0 ? `Out of Stock: ${product.name}` : `Low Stock Alert: ${product.name}`,
          message: `${product.name} now has ${newQty} ${product.unit}. Threshold: ${product.threshold}.`,
          productId: item.productId,
          orderId: order.id,
          userId: 'system',
        });
      }
    }

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const orders = await orderModel.findAll({ type, status });
    res.json({ success: true, data: orders, count: orders.length });
  } catch (error) {
    next(error);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const order = await orderModel.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'dispatched', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
    }
    const updated = await orderModel.updateStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getOrders, getOrderById, updateOrderStatus };
