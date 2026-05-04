# Smart Warehouse Management System (WMS)

## 🚀 Azure Cloud-Native · React · Node.js · Cosmos DB

A production-ready, full-stack Warehouse Management System with smart demand prediction, real-time alerts, and a rich forklift-themed UI.

---

## 🏃‍♂️ Quick Start (Local Dev — No Azure Needed)

The app ships with **demo mode** — an in-memory store with seeded data. No Azure credentials required to run locally.

### 1. Backend

```bash
cd backend
npm install
# Copy env file:
cp .env.example .env
# Start server (demo mode is on by default):
npm run dev
# Server: http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

### Demo Credentials

| Role  | Email             | Password   |
|-------|-------------------|------------|
| Admin | admin@wms.dev     | admin123   |
| Staff | staff@wms.dev     | staff123   |

---

## 🏗 Architecture

```
Warehouse_Management/
├── frontend/          # React 18 + Vite + Tailwind CSS + Recharts
│   └── src/
│       ├── pages/         Landing, Login, Dashboard, Inventory, Orders, Analytics, Notifications, Profile
│       ├── components/    Sidebar, Navbar, AppLayout, UI components
│       ├── context/       AuthContext, NotificationContext
│       └── services/      Axios API layer
│
├── backend/           # Node.js + Express
│   └── src/
│       ├── controllers/   auth, product, order, analytics, ml, notification
│       ├── routes/        REST API routes
│       ├── models/        Cosmos DB + in-memory models
│       ├── middlewares/   JWT auth, error handler
│       └── config/        cosmos.js, jwt.js
│
├── .github/workflows/ # CI/CD GitHub Actions
└── antigravity.yml    # Antigravity config
```

---

## 🔌 API Reference

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login + JWT | Public |
| GET | `/api/auth/profile` | Get own profile | JWT |
| GET | `/api/products` | List products | JWT |
| POST | `/api/products` | Add product | JWT |
| PUT | `/api/products/:id` | Update product | JWT |
| DELETE | `/api/products/:id` | Delete product | Admin |
| POST | `/api/orders` | Create order (auto updates stock) | JWT |
| GET | `/api/orders` | List orders | JWT |
| GET | `/api/analytics/metrics` | Dashboard KPIs | JWT |
| GET | `/api/analytics/demand` | Demand trends | JWT |
| GET | `/api/analytics/inventory-levels` | Inventory chart data | JWT |
| POST | `/api/ml/restock-suggestions` | ML restock suggestions | JWT |
| GET | `/api/ml/forecast/:productId` | 30-day demand forecast | JWT |
| GET | `/api/notifications` | All notifications | JWT |
| PUT | `/api/notifications/:id/read` | Mark read | JWT |

---

## ☁️ Azure Deployment

### Day 1 Commands (Member 3 — DevOps)

```bash
az login

# Resource group
az group create --name wms-rg --location centralindia

# Cosmos DB
az cosmosdb create \
  --name wms-cosmos \
  --resource-group wms-rg \
  --kind GlobalDocumentDB

# App Service
az appservice plan create --name wms-plan --resource-group wms-rg --sku B1 --is-linux
az webapp create --name wms-backend --resource-group wms-rg --plan wms-plan --runtime "NODE|18-lts"

# Static Web App
az staticwebapp create --name wms-frontend --resource-group wms-rg --location eastus2

# Azure Function
az functionapp create --name wms-functions --resource-group wms-rg --consumption-plan-location centralindia --runtime node
```

### Environment Variables (Azure App Service)

Set these in Azure Portal → App Service → Configuration → App Settings:

```
COSMOS_ENDPOINT=https://wms-cosmos.documents.azure.com:443/
COSMOS_KEY=<your-key>
COSMOS_DATABASE_ID=wmsdb
JWT_SECRET=<strong-random-secret>
FRONTEND_URL=https://wms-frontend.azurestaticapps.net
DEMO_MODE=false
```

---

## 🔐 GitHub Secrets Required

| Secret | How to Get |
|--------|-----------|
| `AZURE_BACKEND_PUBLISH_PROFILE` | Portal → App Service → Download publish profile |
| `AZURE_STATIC_TOKEN` | Portal → Static Web Apps → Manage deployment token |
| `AZURE_FUNCTION_PUBLISH_PROFILE` | Portal → Function App → Download publish profile |

---

## 🧠 ML Logic

The demand prediction uses **linear regression** on historical order data:

1. Fetch last 30 days of outbound order items for the selected product
2. Group by day, compute daily quantities
3. Fit linear regression (x = day number, y = units sold)
4. Project next 30 days
5. Compare with current stock → determine if restock needed
6. Output: recommended quantity + urgency level (critical/high/medium/low)

**Guard conditions:**
- Minimum 3 data points required for forecast
- Negative predictions clipped to 0
- Duplicate alert guard in notification triggers

---

## 🎨 UI Design System

- **Primary**: Amber `#f59e0b` / `#d97706`
- **Background**: Navy `#0f172a` / `#1e293b`
- **Font**: Outfit (headings) + Inter (body)
- **Effects**: Glassmorphism, ambient glow, float animation (forklift)
- **Charts**: Recharts — BarChart, LineChart, AreaChart

---

## 👥 Team Sprint Plan

| Sprint | Focus | Member |
|--------|-------|--------|
| Sprint 1 | Auth + Inventory + Azure infra | M1 + M2 + M3 |
| Sprint 2 | Orders + Dashboard + Alerts | M1 + M2 + M3 |
| Sprint 3 | ML + Analytics + CI/CD | M1 + M2 + M3 |

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, Framer Motion |
| Backend | Node.js, Express, bcryptjs, jsonwebtoken, uuid |
| Database | Azure Cosmos DB (NoSQL) with in-memory fallback |
| Auth | JWT (RS256), bcrypt password hashing |
| Cloud | Azure App Service, Cosmos DB, Static Web Apps, Functions |
| CI/CD | GitHub Actions (3 jobs: test → backend → frontend) |
| ML | Rule-based linear regression, extendable to Azure ML |
