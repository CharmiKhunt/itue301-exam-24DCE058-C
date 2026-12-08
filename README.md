# SwiftParcel — Modern Courier Booking & Tracking Platform

> **"Every Parcel. Every Mile. Every Time."**

SwiftParcel is a full-stack courier booking, hub management, and parcel tracking platform built with **React (Vite + Tailwind CSS)**, **Node.js + Express.js**, and **MongoDB (Mongoose ODM)**.

---

## Main Features

- **Role-Based JWT Authentication**: Secure customer registration and login (`customer`, `agent`, `admin`) using `bcryptjs` password hashing and 1-hour JWT tokens. Public registration strictly assigns the `customer` role.
- **Customer Dashboard**: Live shipment statistics (total, booked, in-transit, delivered), recent shipments, status distribution overview, and recent activity from MongoDB.
- **Parcel Booking & Dynamic Pricing**: Origin hub selection (inactive hubs disabled), live charge preview (`₹50 + ₹20 × weightKg`, `×1.5` for Express, rounded), and independent server-side charge calculation.
- **My Parcels & Tracking Experience**: Client-side search by Tracking ID, status filtering, booking cancellation with confirmation dialog, and a step-by-step parcel progress timeline (`Booked → In Transit → Out for Delivery → Delivered`).
- **Lazy-Loaded Agent Operations Panel**: Code-split with `React.lazy()` and `Suspense`, enabling agents to advance parcel statuses sequentially and toggle hub operational status.
- **In-Memory Caching & Async Notifications**: `node-cache` (60s TTL) with `X-Cache: MISS/HIT` headers on `GET /api/v1/hubs`, plus non-blocking `EventEmitter` background SMS/email notifications on parcel booking.

---

## Technologies Used

- **Frontend**: React 18, Vite 6, React Router DOM v6, Context API, Axios, Tailwind CSS v4, Lucide React, React Hot Toast
- **Backend**: Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `node-cache`, Node.js `EventEmitter`, `dotenv`, `cors`
- **Database**: MongoDB, Mongoose ODM

---

## Folder Structure

```text
AWDF_PRACTICAL/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/
│   │   └── generateTrackingId.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── DashboardStatCard.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Setup

### 1. MongoDB Setup
Ensure MongoDB Community Server is installed and running locally on `mongodb://127.0.0.1:27017`.

### 2. Environment Variables
Create `.env` files from the provided `.env.example` templates:

**`backend/.env`**:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=your_secret_key
```

**`frontend/.env`**:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Install Dependencies & Seed Database
```bash
# Backend
cd backend
npm install
npm run seed

# Frontend
cd ../frontend
npm install
```

### 4. Run the Application
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

### Seeded Test Accounts
- **Customer**: `customer@swiftparcel.com` / `Customer@123`
- **Agent**: `agent@swiftparcel.com` / `Agent@123`

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (role forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT |
| `GET` | `/api/v1/hubs` | Public | List all hubs (`node-cache` 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Book a parcel (server-side charge, emits `parcel-booked`) |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels (newest first) |
| `GET` | `/api/v1/parcels` | Agent | List all parcels for operational status management |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Customer (Owner) | Cancel a parcel only when status is `booked` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance parcel status by one step (`booked → in-transit → out-for-delivery → delivered`) |

---

## Authentication & Database Schemas

- **Authentication**: Passwords are hashed with `bcryptjs` (salt rounds: 10) and excluded from queries via `select: false`. `POST /auth/login` issues a JWT signed with `JWT_SECRET` containing `{ id, role }` with a 1-hour expiration (`expiresIn: '1h'`). `authGuard` verifies the Bearer token and `authorize(...roles)` enforces role permissions.
- **Database Collections**:
  - `Customer`: `name`, `email` (unique, lowercase), `password` (`select: false`), `phone`, `role` (`customer | agent | admin`), `timestamps`.
  - `Hub`: `name`, `city`, `pincode` (6 digits), `isOperational`, `timestamps`.
  - `Parcel`: `trackingId` (unique), `customerId` (ref `Customer`), `originHubId` (ref `Hub`), `destinationCity`, `weightKg` (0.1–30), `serviceType` (`standard | express`), `charge`, `status`, `timestamps`, compound index `{ customerId: 1, createdAt: -1 }`.

---

## Business Rule Calculation

$$\text{Charge} = \text{round}\big((50 + 20 \times \text{weightKg}) \times \text{serviceMultiplier}\big)$$

- `serviceMultiplier` is `1` for `standard` and `1.5` for `express`.
- Examples: 2 kg Standard = **₹90**; 2 kg Express = **₹135**.
- The frontend computes a live preview during render without storing derived state, while the backend independently computes and persists the final charge.

---

## Richardson Maturity Model (RMM)

**Level 2 (Resources + HTTP Verbs + Status Codes)**  
The API models domain entities as distinct URI resources (`/hubs`, `/parcels`, `/auth`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) along with accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not implement HATEOAS hypermedia links required for Level 3.

---

## Performance & Caching Measurements

### Lazy-Loading Bundle-Size Comparison (`npm run build`)

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzipped Main | `AgentPanel` Chunk |
| :--- | :--- | :--- | :--- |
| Before Lazy Loading | _[Record before-lazy-loading build size]_ | _[Record gzip]_ | N/A |
| After Lazy Loading (`React.lazy`) | **307.62 kB** | **96.24 kB** | **8.22 kB** (gzip: **2.72 kB**) |

### `node-cache` MISS vs. HIT Response Times (`GET /api/v1/hubs`)

| Observation | Cache `MISS` Server Time | Cache `HIT` Server Time |
| :--- | :--- | :--- |
| Observation 1 | 22 ms (client: 36.26 ms) | 1 ms (client: 2.22 ms) |
| Observation 2 | _[Record 2nd MISS after invalidation]_ | 1 ms (client: 9.34 ms) |
| Observation 3 | _[Record 3rd MISS after invalidation]_ | 2 ms (client: 13.67 ms) |
| **Average** | _[Compute average after 3 MISS runs]_ | **1.33 ms** (server) |

**Cache Interpretation**: On a `MISS`, Express queries MongoDB and serializes the result into `node-cache` under key `hubs:all` (60s TTL). Subsequent `HIT` requests bypass the database entirely and serve data from RAM, reducing server handler latency from ~22 ms to ~1–2 ms.

---

## EventEmitter Asynchronous Notification

When `POST /api/v1/parcels` saves a parcel, it emits `parcel-booked` on a shared `EventEmitter` instance (`events/parcelEvents.js`) and immediately returns HTTP `201` (~15–29 ms). The listener (`listeners/notificationListener.js`) runs asynchronously in the background with a simulated 2-second SMS delay, logging `[NOTIFY] start` and `[NOTIFY] done` after the HTTP response has already completed.

---

## Scaling Analysis (3 Backend Instances Behind a Load Balancer)

If 3 Express instances run behind a load balancer:
1. **`node-cache` becomes inconsistent**: Each instance maintains its own isolated in-memory cache. When an agent hits Instance A to toggle a hub (`PATCH /api/v1/hubs/:id`), only Instance A's `hubs:all` cache is invalidated; Instances B and C continue serving stale hub data until their 60s TTL expires.
2. **In-process `EventEmitter` is coupled to the HTTP worker**: Notifications execute inside the same Node process that handles API traffic, meaning if an instance crashes or restarts mid-2-second delay, the notification is lost, and heavy notification loads compete with API request handling.

**Recommended Production Replacements**:
- **Shared Distributed Cache**: Replace `node-cache` with **Redis** so all 3 instances read from and invalidate a single shared cache store.
- **Distributed Message Broker / Queue**: Replace the in-process `EventEmitter` with **RabbitMQ**, **Apache Kafka**, or **BullMQ (Redis-backed)** so notification jobs are persisted, load-balanced across dedicated worker processes, and retried on failure.
- **Stateless Backend Design**: Keep all Express instances stateless (no local session/cache/job state) so horizontal scaling behind a load balancer is safe and predictable.
