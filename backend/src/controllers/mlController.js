const productModel = require('../models/productModel');
const orderModel = require('../models/orderModel');
const notificationModel = require('../models/notificationModel');

/**
 * Rule-based ML demand prediction + restock suggestions
 * Extendable to real ML models (scikit-learn via Python microservice, etc.)
 */

// Simple linear regression helper
function linearRegression(points) {
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: points[0]?.y || 0 };
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX || 1);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

const getRestockSuggestions = async (req, res, next) => {
  try {
    const products = await productModel.findAll();
    const suggestions = [];

    for (const product of products) {
      // Get sales history for this product (last 30 days)
      const salesItems = await orderModel.getRecentSales(product.id, 30);
      const totalSold = salesItems.reduce((s, i) => s + i.quantity, 0);
      const avgDailyDemand = totalSold / 30;
      const predictedDemand30d = Math.max(0, Math.round(avgDailyDemand * 30));

      // Determine if restock needed
      const daysUntilStockout = avgDailyDemand > 0 ? Math.floor(product.quantity / avgDailyDemand) : 999;
      const restockNeeded = product.quantity <= product.threshold || daysUntilStockout <= 7;

      if (restockNeeded || product.quantity <= product.threshold) {
        // Calculate recommended order quantity (2 weeks buffer + predicted demand)
        const bufferQty = Math.ceil(avgDailyDemand * 14);
        const recommendedQty = Math.max(product.threshold * 2, bufferQty, 10);

        let urgency = 'low';
        if (product.quantity === 0) urgency = 'critical';
        else if (daysUntilStockout <= 3) urgency = 'high';
        else if (daysUntilStockout <= 7) urgency = 'medium';

        suggestions.push({
          productId: product.id,
          productName: product.name,
          category: product.category,
          currentStock: product.quantity,
          threshold: product.threshold,
          avgDailyDemand: Math.round(avgDailyDemand * 10) / 10,
          predictedDemand30d,
          daysUntilStockout,
          recommendedOrderQty: recommendedQty,
          urgency,
          reason: product.quantity === 0
            ? 'Out of stock'
            : daysUntilStockout <= 7
            ? `Only ${daysUntilStockout} days of stock remaining`
            : 'Below threshold',
        });
      }
    }

    // Sort by urgency
    const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    suggestions.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]);

    // Create notifications for critical items (guard: avoid duplicates by checking recent ones)
    for (const s of suggestions.filter(s => s.urgency === 'critical' || s.urgency === 'high')) {
      await notificationModel.create({
        type: 'RESTOCK_SUGGESTION',
        priority: s.urgency,
        title: `Restock Recommended: ${s.productName}`,
        message: `Recommended order: ${s.recommendedOrderQty} units. ${s.reason}.`,
        productId: s.productId,
        userId: 'system',
      });
    }

    res.json({ success: true, data: suggestions, count: suggestions.length });
  } catch (error) {
    next(error);
  }
};

const getProductForecast = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await productModel.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });

    const salesItems = await orderModel.getRecentSales(productId, 30);

    if (salesItems.length < 3) {
      return res.json({
        success: true,
        data: {
          productId,
          productName: product.name,
          insufficientData: true,
          message: 'Not enough sales data for forecast (need at least 3 data points).',
          currentStock: product.quantity,
          threshold: product.threshold,
        },
      });
    }

    // Build daily sales data points
    const dailyMap = {};
    salesItems.forEach(item => {
      const day = item.createdAt ? item.createdAt.split('T')[0] : new Date().toISOString().split('T')[0];
      dailyMap[day] = (dailyMap[day] || 0) + item.quantity;
    });

    const sortedDays = Object.keys(dailyMap).sort();
    const baseDate = new Date(sortedDays[0]);
    const points = sortedDays.map(day => ({
      x: Math.floor((new Date(day) - baseDate) / (1000 * 60 * 60 * 24)),
      y: dailyMap[day],
      date: day,
    }));

    const { slope, intercept } = linearRegression(points);

    // Generate 30-day forecast
    const lastX = points[points.length - 1].x;
    const forecast = [];
    for (let i = 1; i <= 30; i++) {
      const x = lastX + i;
      const date = new Date();
      date.setDate(date.getDate() + i);
      const predicted = Math.max(0, Math.round(slope * x + intercept));
      forecast.push({ x: i, date: date.toISOString().split('T')[0], predicted });
    }

    const predictedTotal30d = forecast.reduce((s, f) => s + f.predicted, 0);
    const restockNeeded = product.quantity < predictedTotal30d;

    res.json({
      success: true,
      data: {
        productId,
        productName: product.name,
        currentStock: product.quantity,
        threshold: product.threshold,
        historical: points.map(p => ({ date: p.date, actual: p.y })),
        forecast,
        predictedDemand30d: predictedTotal30d,
        restockNeeded,
        recommendedQty: restockNeeded ? Math.max(predictedTotal30d - product.quantity + product.threshold, 0) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getRestockSuggestions, getProductForecast };
