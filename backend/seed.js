const { inMemoryStore } = require('./src/config/cosmos');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

/**
 * Seeds the in-memory store with realistic warehouse demo data.
 * Called on server startup when DEMO_MODE=true.
 */
async function seedDemoData() {
  // Seed admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const staffPassword = await bcrypt.hash('staff123', 10);

  inMemoryStore.users = [
    {
      id: uuidv4(),
      name: 'Alex Morgan',
      email: 'admin@wms.dev',
      password: adminPassword,
      role: 'admin',
      avatar: null,
      department: 'Management',
      phone: '+91 98765 43210',
      createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      name: 'Sam Wilson',
      email: 'staff@wms.dev',
      password: staffPassword,
      role: 'staff',
      avatar: null,
      department: 'Operations',
      phone: '+91 91234 56789',
      createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  // Seed products
  const categories = ['Electronics', 'Furniture', 'Apparel', 'Food & Beverage', 'Tools', 'Raw Materials'];
  const products = [
    { name: 'Industrial Drill Set', category: 'Tools', quantity: 45, threshold: 20, price: 2850, sku: 'TLS-001', location: 'Rack A-12', unit: 'sets' },
    { name: 'Laptop HP ProBook', category: 'Electronics', quantity: 12, threshold: 15, price: 68000, sku: 'ELC-002', location: 'Shelf B-03', unit: 'units' },
    { name: 'Office Chair Ergonomic', category: 'Furniture', quantity: 8, threshold: 10, price: 12500, sku: 'FRN-003', location: 'Zone C', unit: 'units' },
    { name: 'Wireless Headphones', category: 'Electronics', quantity: 0, threshold: 25, price: 4500, sku: 'ELC-004', location: 'Shelf B-07', unit: 'units' },
    { name: 'Safety Gloves (Pack)', category: 'Tools', quantity: 200, threshold: 100, price: 350, sku: 'TLS-005', location: 'Rack D-01', unit: 'packs' },
    { name: 'Steel Reinforcement Rods', category: 'Raw Materials', quantity: 5, threshold: 50, price: 1200, sku: 'RAW-006', location: 'Yard E', unit: 'bundles' },
    { name: 'Denim Jacket (M)', category: 'Apparel', quantity: 60, threshold: 30, price: 2200, sku: 'APP-007', location: 'Shelf F-02', unit: 'pieces' },
    { name: 'Coffee Beans Premium', category: 'Food & Beverage', quantity: 3, threshold: 20, price: 800, sku: 'FB-008', location: 'Cold Store G', unit: 'kg bags' },
    { name: 'Monitor 27" 4K', category: 'Electronics', quantity: 18, threshold: 10, price: 32000, sku: 'ELC-009', location: 'Shelf B-12', unit: 'units' },
    { name: 'Hydraulic Jack 5T', category: 'Tools', quantity: 15, threshold: 8, price: 9800, sku: 'TLS-010', location: 'Rack A-20', unit: 'units' },
    { name: 'Plywood 18mm Sheet', category: 'Raw Materials', quantity: 120, threshold: 50, price: 1800, sku: 'RAW-011', location: 'Yard F', unit: 'sheets' },
    { name: 'Running Shoes Nike', category: 'Apparel', quantity: 7, threshold: 25, price: 8500, sku: 'APP-012', location: 'Shelf F-08', unit: 'pairs' },
  ];

  const now = Date.now();
  inMemoryStore.products = products.map((p, i) => ({
    id: uuidv4(),
    ...p,
    imageUrl: null,
    lastUpdated: new Date(now - i * 3600000).toISOString(),
    createdAt: new Date(now - (i + 1) * 86400000 * 3).toISOString(),
  }));

  // Seed orders
  const statuses = ['completed', 'completed', 'completed', 'pending', 'processing'];
  const orders = [];
  for (let i = 0; i < 20; i++) {
    const daysAgo = Math.floor(Math.random() * 14);
    const type = i % 3 === 0 ? 'IN' : 'OUT';
    const randomProduct = inMemoryStore.products[Math.floor(Math.random() * inMemoryStore.products.length)];
    const qty = Math.floor(Math.random() * 10) + 1;
    orders.push({
      id: uuidv4(),
      orderId: `ORD-${1000 + i}`,
      type,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      items: [{ productId: randomProduct.id, productName: randomProduct.name, quantity: qty, unitPrice: randomProduct.price }],
      totalValue: qty * randomProduct.price,
      notes: i % 4 === 0 ? 'Urgent delivery' : '',
      createdBy: inMemoryStore.users[0].id,
      createdByName: i % 2 === 0 ? 'Alex Morgan' : 'Sam Wilson',
      createdAt: new Date(now - daysAgo * 86400000 - Math.random() * 3600000 * 8).toISOString(),
      updatedAt: new Date(now - daysAgo * 86400000).toISOString(),
    });
  }
  inMemoryStore.orders = orders;

  // Seed notifications
  const lowStockProducts = inMemoryStore.products.filter(p => p.quantity <= p.threshold);
  inMemoryStore.notifications = lowStockProducts.map(p => ({
    id: uuidv4(),
    type: p.quantity === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK',
    priority: p.quantity === 0 ? 'critical' : 'high',
    title: p.quantity === 0 ? `Out of Stock: ${p.name}` : `Low Stock: ${p.name}`,
    message: `${p.name} has ${p.quantity} ${p.unit} remaining. Threshold: ${p.threshold}.`,
    productId: p.id,
    userId: 'system',
    read: false,
    createdAt: new Date(now - Math.random() * 86400000 * 2).toISOString(),
  }));

  console.log(`✅ Demo data seeded: ${inMemoryStore.users.length} users, ${inMemoryStore.products.length} products, ${inMemoryStore.orders.length} orders, ${inMemoryStore.notifications.length} notifications`);
  console.log(`   Login: admin@wms.dev / admin123  |  staff@wms.dev / staff123`);
}

module.exports = { seedDemoData };
