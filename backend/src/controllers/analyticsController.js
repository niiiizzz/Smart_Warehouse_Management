const { inMemoryStore } = require('../config/cosmos');
const productModel = require('../models/productModel');
const orderModel = require('../models/orderModel');

const getDashboardMetrics = async (req, res, next) => {
  try {
    const products = await productModel.findAll();
    const orders = await orderModel.findAll();

    const lowStockProducts = products.filter(p => p.quantity <= p.threshold);
    const totalValue = products.reduce((sum, p) => sum + p.quantity * p.price, 0);
    const todayOrders = orders.filter(o => {
      const today = new Date().toDateString();
      return new Date(o.createdAt).toDateString() === today;
    });
    const revenue = orders
      .filter(o => o.type === 'OUT' && o.status === 'completed')
      .reduce((sum, o) => sum + (o.totalValue || 0), 0);

    // Category breakdown
    const categoryBreakdown = {};
    products.forEach(p => {
      if (!categoryBreakdown[p.category]) categoryBreakdown[p.category] = { count: 0, quantity: 0, value: 0 };
      categoryBreakdown[p.category].count++;
      categoryBreakdown[p.category].quantity += p.quantity;
      categoryBreakdown[p.category].value += p.quantity * p.price;
    });

    // Orders over time (last 7 days)
    const ordersOverTime = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayOrders = orders.filter(o => o.createdAt && o.createdAt.startsWith(dateStr));
      ordersOverTime.push({
        date: dateStr,
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        inbound: dayOrders.filter(o => o.type === 'IN').length,
        outbound: dayOrders.filter(o => o.type === 'OUT').length,
        total: dayOrders.length,
      });
    }

    res.json({
      success: true,
      data: {
        totalProducts: products.length,
        totalOrders: orders.length,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: products.filter(p => p.quantity === 0).length,
        totalInventoryValue: Math.round(totalValue * 100) / 100,
        totalRevenue: Math.round(revenue * 100) / 100,
        todayOrderCount: todayOrders.length,
        categoryBreakdown: Object.entries(categoryBreakdown).map(([name, data]) => ({ name, ...data })),
        ordersOverTime,
        topProducts: products
          .sort((a, b) => b.price * b.quantity - a.price * a.quantity)
          .slice(0, 5)
          .map(p => ({ id: p.id, name: p.name, quantity: p.quantity, value: p.price * p.quantity })),
        lowStockProducts: lowStockProducts.slice(0, 5),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getDemandTrends = async (req, res, next) => {
  try {
    const orders = await orderModel.findAll({ type: 'OUT', status: 'completed' });

    // Group by week
    const weeklyDemand = {};
    orders.forEach(order => {
      const date = new Date(order.createdAt);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];
      if (!weeklyDemand[weekKey]) weeklyDemand[weekKey] = { week: weekKey, demand: 0, orders: 0 };
      weeklyDemand[weekKey].demand += order.items?.reduce((s, i) => s + i.quantity, 0) || 0;
      weeklyDemand[weekKey].orders++;
    });

    const trends = Object.values(weeklyDemand).sort((a, b) => a.week.localeCompare(b.week)).slice(-12);

    res.json({ success: true, data: trends });
  } catch (error) {
    next(error);
  }
};

const getInventoryLevels = async (req, res, next) => {
  try {
    const products = await productModel.findAll();
    const data = products.map(p => ({
      name: p.name.length > 15 ? p.name.slice(0, 15) + '…' : p.name,
      fullName: p.name,
      quantity: p.quantity,
      threshold: p.threshold,
      isLow: p.quantity <= p.threshold,
      category: p.category,
    }));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardMetrics, getDemandTrends, getInventoryLevels };
