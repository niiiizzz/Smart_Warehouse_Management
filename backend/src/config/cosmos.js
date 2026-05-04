const { CosmosClient } = require('@azure/cosmos');

// In-memory store for demo mode (no Azure credentials needed)
const inMemoryStore = {
  users: [],
  products: [],
  orders: [],
  notifications: [],
};

class CosmosDB {
  constructor() {
    this.client = null;
    this.database = null;
    this.containers = {};
    this.demoMode = process.env.DEMO_MODE === 'true';
  }

  async connect() {
    if (this.demoMode) {
      console.log('✅ Running in DEMO MODE (in-memory store)');
      return;
    }

    try {
      this.client = new CosmosClient({
        endpoint: process.env.COSMOS_ENDPOINT,
        key: process.env.COSMOS_KEY,
      });

      const { database } = await this.client.databases.createIfNotExists({
        id: process.env.COSMOS_DATABASE_ID || 'wmsdb',
      });
      this.database = database;

      const containerDefs = [
        { id: 'users', partitionKeyPath: '/id' },
        { id: 'products', partitionKeyPath: '/category' },
        { id: 'orders', partitionKeyPath: '/type' },
        { id: 'notifications', partitionKeyPath: '/userId' },
      ];

      for (const def of containerDefs) {
        const { container } = await this.database.containers.createIfNotExists(def);
        this.containers[def.id] = container;
      }

      console.log('✅ Connected to Azure Cosmos DB');
    } catch (error) {
      console.error('❌ Cosmos DB connection failed:', error.message);
      console.log('🔄 Falling back to demo mode');
      this.demoMode = true;
    }
  }

  getContainer(name) {
    if (this.demoMode) return null;
    return this.containers[name];
  }

  getStore() {
    return inMemoryStore;
  }

  isDemoMode() {
    return this.demoMode;
  }
}

const db = new CosmosDB();
module.exports = { db, inMemoryStore };
