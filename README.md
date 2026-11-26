# STYLESTORE — Luxury Fashion E-Commerce & Omni-Channel Retail Management System

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20Mode-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express%204-339933?logo=nodedotjs&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Recharts](https://img.shields.io/badge/Analytics-Recharts-22B5BF)](https://recharts.org/)

A full-stack luxury fashion e-commerce platform and multi-branch retail ERP platform built with React (Vite), strict TypeScript, Tailwind CSS, Node.js, Express, MongoDB, and Recharts.

**O'zbekcha:** Zamonaviy kiyim-kechak do'konlari tarmog'i va ko'p filialli ombor/savdo boshqaruvi (ERP) uchun mo'ljallangan to'liq Full-Stack platforma. Mijozlar uchun veb-sayt hamda 4 xil rolga asoslangan (RBAC) Admin Dashboard tizimidan iborat.

---

## 📐 System Architecture

```mermaid
flowchart LR
    U[Customer Storefront<br/>React + Vite + Tailwind] -->|JWT + HTTPS| API[Express REST API<br/>Helmet + CORS + RateLimit]
    A[Admin Console /admin<br/>Recharts + CSV Export] -->|Role Auth Middleware| API
    API --> AUTH[protect + authorizeRoles]
    AUTH --> CTRL[Zero-Trust Order &<br/>Inventory Engine]
    CTRL --> DB[(MongoDB Atlas / Local)]
    API --> CLD[Cloudinary Media]
```

---

## 👥 Demo Accounts & Credentials (4 RBAC Roles)

Run the database seeder (`npm run seed` in `backend/`) to populate these ready-to-test accounts:

| Role | Access Scope | Email / Identifier | Password |
|---|---|---|---|
| **Super Admin** | Global access across all 3 branches & all 10 admin sections | `admin@stylestore.uz` | `Admin123!` |
| **Branch Admin** | Restricted strictly to assigned branch (`Tashkent City Flagship`) | `branch@stylestore.uz` | `Branch123!` |
| **Warehouse Manager** | Strictly restricted to Inventory & Low-Stock Alerts (`/admin/inventory`) | `warehouse@stylestore.uz` | `Warehouse123!` |
| **Customer** | Public storefront, cart, checkout, wishlist, profile & orders | `user@stylestore.uz` | `User123!` |

---

## 💻 Local Setup & Installation (Lokal Ishga Tushirish)

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local daemon or MongoDB Atlas URI — note: if local MongoDB is offline in dev, the backend automatically initializes an in-memory MongoDB fallback via `mongodb-memory-server`)

### 1. Backend Setup
```powershell
cd backend
npm install
copy .env.example .env
# Seed initial products, categories, branches, users, discounts & orders
npm run seed
# Start Express API in development mode (http://localhost:5000)
npm run dev
```

### 2. Frontend Setup
Open a new terminal in the root directory:
```powershell
npm install
copy .env.example .env
# Start Vite development server (http://localhost:5173)
npm run dev
```

### 3. Automated E2E & Security Verification Suite
Run the full TZ Section 13 verification test suite against the backend API & database:
```powershell
cd backend
npm run build
npm run test:verify
```

And compile/bundle the frontend for production:
```powershell
npm run build
```

---

## ☁️ Production Deployment Guide (MongoDB Atlas + Render + Vercel)

### Step 1: MongoDB Atlas (Database)
1. Create a free M0 Cluster at [cloud.mongodb.com](https://cloud.mongodb.com).
2. Create a database user (`Database Access`) with Read/Write permissions.
3. Under `Network Access`, whitelist Render / allow `0.0.0.0/0`.
4. Copy the connection string: `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/stylestore?retryWrites=true&w=majority`.
5. Run seeding against production Atlas DB once from your terminal:
   ```powershell
   $env:MONGO_URI="mongodb+srv://..."
   cd backend
   npm run seed
   ```

### Step 2: Render (Backend API)
A `render.yaml` Blueprint is included at the repository root.
1. Push this repository to GitHub.
2. Create a new **Web Service** on [render.com](https://render.com) pointing to this repository (`rootDir: backend`).
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add Environment Variables in Render:
   - `NODE_ENV` = `production`
   - `PORT` = `5000`
   - `MONGO_URI` = `<Your MongoDB Atlas URI>`
   - `JWT_SECRET` = `<Strong 64+ char random string>`
   - `JWT_REFRESH_SECRET` = `<Different strong 64+ char random string>`
   - `CLIENT_URL` = `https://your-vercel-app.vercel.app` (supports comma-separated origins)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### Step 3: Vercel (Frontend Storefront & Admin Dashboard)
A root `vercel.json` with SPA rewrite rules (`/(.*) -> /index.html`) is included so direct refreshes on nested routes (e.g., `/product/...`, `/admin/orders`) never return 404.
1. Import the repository on [vercel.com](https://vercel.com) (Root Directory: `./`, Framework Preset: `Vite`).
2. Add Environment Variable:
   - `VITE_API_URL` = `https://your-render-service.onrender.com/api`
3. Deploy. Copy your live `.vercel.app` domain back into Render's `CLIENT_URL` variable so CORS allows authenticated requests with credentials.

---

## 🎓 Defense Study Guide / Loyiha Himoyasi Uchun Qo'llanma

Quyidagi arxitektura yechimlari tizimning xavfsizligi va ishonchliligini ta'minlaydi:

1. **Atomic Stock Reservation (Atomik Ombor Band Qilish) — Concurrent Orders Safety**
   - *English:* When a customer submits `POST /api/orders`, the backend executes `Inventory.findOneAndUpdate` with a conditional `$expr: { $gte: [{ $subtract: ['$stock', '$reservedStock'] }, item.quantity] }` and `$inc: { reservedStock: item.quantity }`. If any item lacks sufficient stock, every prior item reserved in the same request is rolled back cleanly, returning `400 Bad Request`. Stock is only permanently deducted when an order moves to `Delivered` (simultaneously creating an immutable `InventoryLog` record).
   - *O'zbekcha:* Bir vaqtning o'zida ikkita mijoz oxirgi mahsulotni buyurtma qilganda ombor manfiy qiymatga tushib ketmasligi (overselling) uchun MongoDB atomik shartli yangilash (`findOneAndUpdate` + `$expr`) ishlatilgan. Bekor qilinganda (`Cancelled`) band qilingan zaxira avtomatik qaytariladi.

2. **Zero-Trust Order Pricing & Dynamic Discount Automation (Nol Ishonch Tamoyili)**
   - *English:* Client-supplied `price`, `subtotal`, or `totalPrice` values are completely ignored during `POST /api/orders`. Prices are queried directly from MongoDB `Product`, checked against active `Discount` campaigns (`isActive: true` and `startDate <= now <= endDate` in `backend/src/utils/discountHelper.ts`), and shipping fees are calculated server-side using the `Settings` singleton.
   - *O'zbekcha:* Mijoz brauzerdan narxni o'zgartirib yuborishiga (price tampering) yo'l qo'ymaslik uchun barcha narxlar, aktiv chegirmalar va yetkazib berish to'lovi 100% server tomonida bazadan hisoblanadi.

3. **Multi-Layer Role-Based Access Control (Ko'p Qatlamli RBAC Xavfsizligi)**
   - *English:* Protected endpoints combine JWT signature verification (`protect`), strict role gates (`authorizeRoles`), and branch ownership verification (`req.user.branchId`). Customers cannot access other customers' orders (`GET /api/orders/:id` enforces ownership or returns `403`). Passwords are excluded globally (`select: false` + explicit stripping), Helmet secures HTTP headers, and `express-rate-limit` guards login/register endpoints from brute-force attempts.
   - *O'zbekcha:* Har bir API so'rovi JWT token va rol tekshiruvidan (`super_admin`, `branch_admin`, `warehouse_manager`, `customer`) o'tadi. Filial admini boshqa filial ma'lumotlarini ko'ra olmaydi, ombor mudiri esa moliya/buyurtma bo'limlariga kirolmaydi (`403 Forbidden`).

4. **Soft Delete vs. Historical Order Integrity (Tarixiy Ma'lumotlarni Asrash)**
   - *English:* Products store historical snapshots (`productName`, `price`) inside `Order.items`, and standard deletion toggles `isActive: false`. Hard deletion (`?hard=true`, restricted to `super_admin`) explicitly verifies `Order.exists({ 'items.productId': id })` and blocks deletion if referenced in historical receipts.
   - *O'zbekcha:* Avval sotilgan mahsulot o'chirib yuborilsa, eski buyurtma cheklari buzilmasligi uchun standart o'chirish mahsulotni arxivlaydi (`isActive: false`), to'liq o'chirish esa tarixiy buyurtmalarda mavjud bo'lsa bloklanadi.
