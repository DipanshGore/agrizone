<div align="center">

# 🌾 AgriZONE

### Full-Stack Farm-to-Consumer Agricultural Marketplace & Order Platform

Connecting **verified farmers** directly with **customers**—featuring live crop listings, seasonal harvest estimation, secure **Razorpay** & **Cash on Delivery** checkout, **Cloudinary** media hosting, and multi-role dashboards.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://agrizone-izdo.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend_API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=000000)](https://agrizone-vovl.onrender.com/api/health)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=000000)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://expressjs.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Razorpay](https://img.shields.io/badge/Payments-Razorpay-0C2451?style=for-the-badge&logo=razorpay&logoColor=white)](https://razorpay.com/)

[Explore Live App](https://agrizone-izdo.vercel.app) • [API Health Check](https://agrizone-vovl.onrender.com/api/health) • [Report Bug](https://github.com/DipanshGore/agrizone/issues)

</div>

---

## ✨ Key Highlights

- **Direct Farm-to-Table Marketplace (`AgriStore`)**: Browse fresh produce with live search, category filtering, transparent farmer location metadata, stock-aware basket controls, and automatic free delivery on orders `>= ₹500` (`₹40` below `₹500`).
- **Secure Payments & Atomic Inventory**: Supports **Razorpay** online checkout and **Cash on Delivery (COD)** with server-computed totals, constant-time **HMAC-SHA256** (`crypto.timingSafeEqual`) signature verification, idempotent order creation, and **atomic MongoDB `$inc` stock deduction with automatic rollback** on partial basket failures.
- **3-Tier Role-Based Access Control (RBAC)**: Strict **JWT** authentication and role authorization across **Farmer**, **Customer**, and **Admin** portals, with `bcryptjs` password hashing, admin approval gating, invite-code-protected admin registration (`ADMIN_INVITE_CODE`), and per-user ownership checks.
- **Cloud Media Pipeline**: **Multer** memory-buffered image uploads (5 MB cap + MIME/extension validation) uploaded to **Cloudinary** (with local `/uploads` fallback when unconfigured), plus web-optimized homepage hero video (**2.3 MB VP9 WebM** + **4.5 MB faststart H.264 MP4** + instant JPEG poster).
- **Interactive Seasonal Advisory & Modern UI**: Includes an interactive **Seasonal Crop Guide & Harvest Estimator** (`Monsoon / Kharif`, `Winter / Rabi`, `Summer / Zaid`), seasonal navbar indicators, **Framer Motion** animations, **10 lazy-loaded React Router pages**, and a custom botanical **PageLoader**.

---

## 👥 Role Capabilities

| Role | Capabilities |
| :--- | :--- |
| 🌱 **Farmer** | Register with farm location & contact → await admin approval → publish/edit/delete crop listings with images → upload profile picture → track incoming multi-item orders and update per-item fulfillment status (`confirmed` → `packed` → `shipped` → `delivered` / `cancelled`). |
| 🛒 **Customer** | Register with delivery address → await admin approval → search & filter **AgriStore** → build multi-farmer baskets → pay via **Razorpay** or **COD** → track itemized order status, cancel pending orders (restoring stock automatically), and edit profile details. |
| 🛡️ **Admin** | Approve or remove registered farmers & customers (with self-delete/last-admin safeguards), view platform-wide users, crop inventory, and orders, and manage incoming contact inquiries. |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    U["Browser (React 19 + Vite + Tailwind v4)"] -->|HTTPS REST + JWT| V["Vercel Static Hosting\n(agrizone-izdo.vercel.app)"]
    U -->|API Requests| R["Render Web Service\n(Node.js + Express API)"]
    U -->|Checkout Modal| RP["Razorpay Checkout SDK"]
    R -->|Mongoose ODM| DB["MongoDB Atlas\n(User, Crop, Order, ContactMessage)"]
    R -->|Order & Signature Verify| RP
    R -->|5 MB Image Stream| CL["Cloudinary CDN"]
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router DOM 7 (`React.lazy` + `Suspense`), Tailwind CSS v4, Framer Motion, Axios, React Icons, Lucide React, React Hot Toast |
| **Backend** | Node.js (ESM), Express 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Multer 2, Cookie Parser, CORS |
| **Payments & Media** | Razorpay SDK (HMAC-SHA256 verification), Cloudinary v2 |
| **Database & Hosting** | MongoDB Atlas, Vercel (Client), Render (Server) |

---

## 📁 Project Structure

```text
agrizone/
├── Client/                         # React 19 + Vite Frontend (deployed on Vercel)
│   ├── public/                     # Static public assets (logo.PNG)
│   ├── src/
│   │   ├── assets/                 # Optimized hero WebM/MP4/poster & Notfound image
│   │   ├── components/             # Navbar, Footer, PageLoader, ProtectedRoute
│   │   ├── pages/                  # Home, AgriStore, About, Contact, Login, Register, Dashboards
│   │   ├── Routing/                # Lazy-loaded React Router configuration
│   │   └── utils/                  # Axios client (VITE_API_URL), auth helpers, Razorpay loader
│   ├── vercel.json                 # SPA fallback rewrite rules
│   └── package.json
├── server/                         # Node.js + Express Backend (deployed on Render)
│   ├── src/
│   │   ├── config/                 # MongoDB connection setup (db.js)
│   │   ├── middleware/             # JWT auth (verifyToken/verifyAdmin), RBAC, Multer + Cloudinary
│   │   ├── models/                 # User, Crop, Order, ContactMessage schemas
│   │   ├── routes/                 # 28 REST endpoints across 7 modular route files
│   │   ├── scripts/                # Admin seeding CLI (createAdmin.js)
│   │   └── server.js               # Express entry point, CORS, static fallback, /api/health
│   └── package.json
└── README.md
```

---

## 🔌 API Reference

Base URL: `/api` (`28` route endpoints + `/api/health`)

<details>
<summary><strong>Click to expand all API endpoints</strong></summary>

| Group | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Service health check (`{ "status": "ok" }`) |
| **Auth** | `POST /api/auth/register` | Public / Invite | Register `farmer`, `customer`, or invite-gated `admin` |
| **Auth** | `POST /api/auth/login` | Public | Role-checked login returning JWT & user profile |
| **Crops** | `GET /api/crops` | Public | List all available crops with farmer info |
| **Crops** | `GET /api/crops/my` | Farmer | List crops owned by logged-in farmer |
| **Crops** | `POST /api/crops` | Farmer | Create crop listing with optional `cropImage` |
| **Crops** | `PUT /api/crops/:id` | Farmer (Owner) | Update crop listing & replace image |
| **Crops** | `DELETE /api/crops/:id` | Farmer (Owner) / Admin | Delete crop listing |
| **Orders** | `GET /api/orders/payment-config` | Public | Returns Razorpay enabled flag & public `keyId` |
| **Orders** | `POST /api/orders/razorpay/create-order` | Customer | Server-validated Razorpay order initialization |
| **Orders** | `POST /api/orders/razorpay/verify` | Customer | Verify HMAC-SHA256 signature, deduct stock, save paid order |
| **Orders** | `POST /api/orders` | Customer | Place Cash on Delivery order with atomic stock deduction |
| **Orders** | `GET /api/orders/my` | Customer | Fetch customer's order history |
| **Orders** | `PATCH /api/orders/:id/cancel` | Customer (Owner) | Cancel pending order & restore crop inventory |
| **Orders** | `GET /api/orders/farmer` | Farmer | Fetch farmer-scoped order items & totals |
| **Orders** | `PATCH /api/orders/:orderId/items/:itemId/status` | Farmer (Owner) | Advance item fulfillment status (`confirmed` → `delivered` / `cancelled`) |
| **Orders** | `GET /api/orders/admin` | Admin | View all platform orders |
| **Farmer** | `GET /api/farmer/me` | Farmer | Get logged-in farmer profile |
| **Farmer** | `PUT /api/farmer/me` | Farmer | Update farmer details |
| **Farmer** | `PUT /api/farmer/me/profile-picture` | Farmer | Upload/replace farmer profile picture |
| **Farmer** | `DELETE /api/farmer/me/profile-picture` | Farmer | Remove farmer profile picture |
| **Customer** | `GET /api/customer/me` | Customer | Get logged-in customer profile |
| **Customer** | `PUT /api/customer/me` | Customer | Update customer details |
| **Admin** | `GET /api/admin/users` | Admin | List all users (passwords excluded) |
| **Admin** | `PATCH /api/admin/users/:id/approve` | Admin | Approve a pending user account |
| **Admin** | `DELETE /api/admin/users/:id` | Admin | Delete a non-self user account |
| **Admin** | `GET /api/admin/messages` | Admin | List contact form submissions |
| **Admin** | `DELETE /api/admin/messages/:id` | Admin | Delete a contact message |
| **Contact** | `POST /api/contact` | Public | Submit a contact inquiry |

</details>

---

## 🚀 Local Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/DipanshGore/agrizone.git
cd agrizone
```

### 2. Configure Backend (`server/.env`)

Create `server/.env` with your credentials:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_random_jwt_secret
CLIENT_URL=http://localhost:5173

# Optional: Admin signup invite code (otherwise use npm run seed:admin)
ADMIN_INVITE_CODE=your_admin_invite_code

# Optional: Razorpay online checkout (COD works without these)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Optional: Cloudinary media storage (falls back to local /uploads if omitted)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Install dependencies, optionally seed an admin user, and start the backend:

```bash
cd server
npm install

# Create or promote an admin account
npm run seed:admin -- "Admin Name" "admin@example.com" "StrongPassword123"

# Start development server (port 5000)
npm run server
```

### 3. Configure & Run Frontend (`Client`)

In a new terminal:

```bash
cd Client
npm install
```

*(Optional)* Create `Client/.env` if your backend runs on a custom URL (defaults to `http://localhost:5000`):

```env
VITE_API_URL=http://localhost:5000
```

Start the Vite dev server:

```bash
npm run client
```

Useful frontend checks:

```bash
npm run lint    # Run ESLint
npm run build   # Build production bundle to Client/dist
```

---

## 🌐 Deployment

- **Frontend (Vercel)**: Root Directory set to `Client`, SPA routing handled by `Client/vercel.json`, `VITE_API_URL` pointed to the Render backend URL.
- **Backend (Render)**: Root Directory set to `server`, Build Command `npm install`, Start Command `npm start`, `CLIENT_URL` set to the Vercel domain (`https://agrizone-izdo.vercel.app`) for strict CORS.

---

## 👨‍💻 Authors

- **Dipansh Gore** — Full-Stack Development, Architecture, Payments & Cloud Deployment ([@DipanshGore](https://github.com/DipanshGore))

---

<div align="center">

Built with 💚 for modern, transparent, farmer-first agriculture.

</div>
