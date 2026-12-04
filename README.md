# QR-Based Restaurant Ordering App

**Live demo:** https://qr-restaurant-75qa.onrender.com (free hosting: the first visit after 15 idle minutes takes up to a minute to wake up). Demo logins are listed under [Test logins](#test-logins).

Customers scan the QR code on their table, browse the menu, place an order and track it live from their phone — no app install needed. Restaurant staff manage menus, tables and orders from a Shop Admin portal, and the owner oversees every branch from a Master Admin portal.

Built as a MERN application (MongoDB, Express, React, Node.js) for the HCI course project (Phase 4).

## Features

- **Customer panel** (opened by scanning a table QR or typing its 6-character code): menu with category tabs, cart, checkout, live order tracking, "Call a Waiter", feedback after an order is served, and a mini Ludo game while waiting.
- **Shop Admin portal**: live order dashboard, menu management, table management with printable QR codes, waiter calls, shop profile and customer feedback.
- **Master Admin portal**: create and block/unblock branches, add shop admins and master admins, sales reports and feedback across all branches.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 4, lucide-react, qrcode.react |
| Backend | Node.js 20+, Express 5, JWT auth, bcryptjs |
| Database | MongoDB with Mongoose 9 (local MongoDB or MongoDB Atlas) |
| Deployment | Render (single free service for site + API), MongoDB Atlas (free), Docker + Nginx (optional) |

## Project structure

```
.
├── backend/          Express REST API
│   ├── config/       MongoDB connection
│   ├── controllers/  Request handlers
│   ├── middleware/   JWT auth and role checks
│   ├── models/       Mongoose schemas
│   ├── routes/       API routes (/api/auth, /api/master, /api/shop, /api/order, /api/customer, /api/feedback)
│   ├── demoData.js   Demo logins, restaurants, menus and tables
│   ├── seed.js       Resets the database to the demo data
│   └── server.js     Entry point
├── frontend/         React + Vite single-page app
│   └── src/
│       ├── pages/    master/, shop/, customer/, public/ screens
│       ├── components/
│       └── utils/
├── render.yaml       Render deployment blueprint (one free service)
└── DEPLOYMENT.md     Free hosting guide (Atlas + Render)
```

## Prerequisites

- [Node.js](https://nodejs.org/) **20 or newer** (includes npm)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, **or** a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster
- Git

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/ahmed0310/QR-Based-Order-Resturant-App.git
cd QR-Based-Order-Resturant-App
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a file named `backend/.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/qr_restaurant
JWT_SECRET=replace-with-a-long-random-string
PORT=5000
# Optional: comma-separated list of allowed frontend origins. Leave empty to allow all (local dev).
FRONTEND_URL=
```

For MongoDB Atlas, use your connection string instead, e.g.
`mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/qr_restaurant`.

### 3. Load demo data (recommended)

```bash
node seed.js
```

> ⚠️ The seed script **deletes all existing admins, shops, products and orders** in the database before inserting demo data. Only run it on a development database.

It creates one master admin, three restaurants (Pizza Paradise, Burger Heaven, Sushi Delight), a shop admin for each, a full menu and 4 tables for each restaurant, and prints the table codes.

You can also skip this step: when the backend starts against an **empty** database, it loads the same demo data automatically (set `SEED_DEMO=false` in `backend/.env` to turn that off).

### 4. Set up the frontend

```bash
cd ../frontend
npm install
```

No configuration is needed for local use: the frontend automatically talks to the backend on port `5000` of the same host it was opened from. To point it somewhere else, set these in `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000
VITE_APP_BASE_URL=http://localhost:5173
```

## Running the app

Open two terminals.

**Terminal 1 — backend** (http://localhost:5000):

```bash
cd backend
npm run dev
```

Use `npm start` instead to run without auto-reload. You should see `MongoDB Connected ✅` and `Server running on port 5000 🚀`.

**Terminal 2 — frontend** (http://localhost:5173):

```bash
cd frontend
npm run dev
```

Then open http://localhost:5173 in your browser.

### Testing on a phone

To scan table QR codes with a real phone, connect the phone to the same Wi-Fi as your computer and open the app on the computer via its **network IP** (Vite prints it as `Network: http://192.168.x.x:5173`). QR codes generated from that page will point to your computer's IP, so the phone can open them. Camera scanning inside the app requires HTTPS or `localhost`; on plain HTTP over Wi-Fi, scan with the phone's camera app or type the 6-character table code at `/scan`.

### Other scripts

| Folder | Command | Purpose |
|---|---|---|
| frontend | `npm run build` | Production build into `frontend/dist` |
| frontend | `npm run preview` | Serve the production build locally |
| frontend | `npm run lint` | Run ESLint |

## Test logins

These accounts exist after the demo data is loaded (step 3, or automatically on first start, including on the deployed site). On a deployment, use the same paths on your Render URL, e.g. `https://<your-app>.onrender.com/login/master`.

| Role | Login page | Email | Password |
|---|---|---|---|
| Master Admin | http://localhost:5173/login/master | `admin@qrmenu.com` | `admin123` |
| Shop Admin — Pizza Paradise | http://localhost:5173/login/shop | `admin@pizzaparadise.com` | `shop123` |
| Shop Admin — Burger Heaven | http://localhost:5173/login/shop | `admin@burgerheaven.com` | `shop123` |
| Shop Admin — Sushi Delight | http://localhost:5173/login/shop | `admin@sushidelight.com` | `shop123` |

Customers do **not** need an account.

> These are public demo credentials. Don't use them for a real restaurant. Five wrong passwords in a row lock an account for 15 minutes.

## Trying the customer flow

1. Log in as a **Shop Admin** (e.g. Pizza Paradise). The demo data already includes 4 tables per restaurant; you can add more under **Tables**.
2. Open **QR Code**, then either scan the table's QR with your phone or open its link in a new tab. You can also go to `/scan` and type the 6-character code printed under the QR.
3. Browse the menu, add items to the cart and place an order.
4. Back in the Shop Admin **Dashboard**, move the order through *Preparing → Ready → Served*. The customer's order page updates automatically.
5. Once served, the customer can leave feedback, which appears in the Shop Admin and Master Admin feedback pages.

## API overview

All endpoints are served from `http://localhost:5000`. Protected routes need an `Authorization: Bearer <token>` header (the token is returned by the login endpoints).

| Base path | Access | Purpose |
|---|---|---|
| `/api/auth` | Public | Master admin and shop admin login |
| `/api/master` | Master Admin | Shops, admins, dashboard stats, sales, feedback |
| `/api/shop` | Shop Admin (menu/QR lookups public) | Menu items, tables, shop profile |
| `/api/order` | Shop Admin | Order list, status updates, dashboard stats |
| `/api/customer` | Public | Table session, place/track orders, call waiter, feedback |
| `/api/feedback` | Shop Admin | The shop's own feedback |
| `/health` | Public | Health check |

## Deployment

The app deploys for free as **one Render web service** (it builds the frontend and the backend serves both the site and the API from one URL) plus a **free MongoDB Atlas** database. Demo data loads automatically on first start. See [DEPLOYMENT.md](DEPLOYMENT.md) for the step-by-step guide (about 10–15 minutes). Dockerfiles are also included in `backend/` and `frontend/` if you prefer to host the parts separately.

## Troubleshooting

- **`MongoDB Error ❌`** on backend start: check that MongoDB is running and `MONGO_URI` in `backend/.env` is correct. For Atlas, make sure your IP is allowed under *Network Access*.
- **Login fails with network error**: make sure the backend is running on port 5000, and if you set `FRONTEND_URL`, that it matches the address in your browser.
- **QR code opens but the phone can't load it**: open the Shop Admin through your computer's network IP (not `localhost`) before generating/viewing QR codes, and keep the phone on the same Wi-Fi.
