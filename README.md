# ⚡ Smart Save

> A production-ready personal digital storage tool — save text, links, and images from anywhere, organise them automatically, and retrieve them instantly.

![Smart Save](https://img.shields.io/badge/stack-React%20%2B%20Node%20%2B%20MongoDB-orange?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Setup](#local-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Architecture Notes](#architecture-notes)

---

## Features

- **Quick Save** — capture Text, Links, and Images in three clicks
- **Tagging** — add up to 10 tags per item; auto-suggest common tags
- **Real-time Search** — debounced keyword search across content and tags
- **Filters** — filter by type (text / link / image) or view starred items
- **Sorting** — by date created or content type
- **Star / Favourite** — mark important items with optimistic UI updates
- **Image Uploads** — Cloudinary-backed with auto-compression and WebP conversion
- **JWT Auth** — register, login, token refresh, protected routes
- **Responsive** — mobile-first, works on all screen sizes

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18 + Vite + CSS Modules     |
| Backend   | Node.js + Express.js              |
| Database  | MongoDB + Mongoose                |
| Auth      | JWT + bcryptjs                    |
| Images    | Cloudinary + multer               |
| Validation| express-validator                 |
| Security  | helmet + cors + express-rate-limit|

---

## Project Structure

```
smart-save/
├── client/                     # React frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── FilterBar.jsx
│   │   │   ├── ItemCard.jsx
│   │   │   ├── ItemList.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── SaveItemModal.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── StarButton.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Global auth state
│   │   ├── hooks/
│   │   │   ├── useItems.js      # Item CRUD + search state
│   │   │   └── useToast.js      # Notification system
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── SignupPage.jsx
│   │   │   └── DashboardPage.jsx
│   │   ├── services/
│   │   │   └── api.js           # Axios instance + API methods
│   │   ├── styles/
│   │   │   └── globals.css      # Design tokens + global styles
│   │   └── utils/
│   │       └── helpers.js       # Date, URL, FormData utilities
│   ├── index.html
│   └── vite.config.js
│
├── server/                     # Express backend
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── cloudinary.js       # Cloudinary + multer setup
│   ├── controllers/
│   │   ├── authController.js   # register / login / getMe
│   │   └── itemsController.js  # CRUD + search
│   ├── middleware/
│   │   ├── auth.js             # JWT protect middleware
│   │   ├── errorHandler.js     # Centralised error handling
│   │   └── validation.js       # express-validator rule sets
│   ├── models/
│   │   ├── User.js             # User schema (password hashed)
│   │   └── Item.js             # Item schema (text/link/image)
│   ├── routes/
│   │   ├── auth.js             # /api/auth/*
│   │   └── items.js            # /api/items/*
│   └── index.js                # Entry point
│
└── README.md
```

---

## Local Setup

### Prerequisites

- Node.js ≥ 18
- MongoDB Atlas account (free tier works)
- Cloudinary account (free tier works)

### 1. Clone and install

```bash
git clone https://github.com/mohd-anas-ansari-666/smart-save.git
cd smart-save

# Install backend dependencies
cd server && npm install

# Install frontend dependencies
cd ../client && npm install
```

### 2. Configure environment variables

**Backend** — copy and fill in:
```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/smart-save
JWT_SECRET=your_64_char_random_secret
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
```

**Frontend** — copy and fill in:
```bash
cd client
cp .env.example .env
```

Edit `client/.env`:
```env
# Leave empty in dev — Vite proxy handles it
VITE_API_URL=
```

### 3. Generate a secure JWT secret

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Run in development

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Environment Variables

### Server

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | HTTP port (default: 5000) |
| `NODE_ENV` | No | `development` or `production` |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string |
| `JWT_SECRET` | **Yes** | Min 32-char random secret |
| `JWT_EXPIRES_IN` | No | Token expiry (default: 7d) |
| `CLOUDINARY_CLOUD_NAME` | **Yes** | From Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | **Yes** | From Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | **Yes** | From Cloudinary dashboard |
| `CLIENT_URL` | No | CORS origin (default: localhost:5173) |

### Client

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | No | Production API URL (empty in dev) |

---

## API Reference

### Auth

```
POST /api/auth/register
Body: { name, email, password }
Returns: { token, user }

POST /api/auth/login
Body: { email, password }
Returns: { token, user }

GET /api/auth/me                    [JWT required]
Returns: { user }
```

### Items

All item routes require `Authorization: Bearer <token>` header.

```
POST /api/items                     [multipart/form-data]
Body: type, content?, tags[]?, image? (file)
Returns: { item }

GET /api/items
Query: type?, starred?, sortBy?, order?, page?, limit?
Returns: { items, pagination }

GET /api/items/search
Query: q (required), type?, page?, limit?
Returns: { items, query, pagination }

PUT /api/items/:id
Body: content?, tags?, starred?
Returns: { item }

DELETE /api/items/:id
Returns: { message }
```

---

## Deployment

### Backend → Render

1. Push code to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set **Root Directory** to `server`
4. **Build Command**: `npm install`
5. **Start Command**: `node index.js`
6. Add all environment variables from `server/.env.example`

### Frontend → Vercel

1. Create a new project on [vercel.com](https://vercel.com)
2. Set **Root Directory** to `client`
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`
5. Add environment variable:
   - `VITE_API_URL` = `https://your-render-app.onrender.com`

### Frontend → Netlify

1. Create a new site on [netlify.com](https://netlify.com)
2. Set **Base directory** to `client`
3. **Build command**: `npm run build`
4. **Publish directory**: `client/dist`
5. Add `VITE_API_URL` in Site settings → Environment variables

### Database → MongoDB Atlas

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas) → Create free cluster
2. **Database Access** → Add a database user
3. **Network Access** → Add IP `0.0.0.0/0` (allow all, for cloud deployments)
4. **Connect** → Drivers → Copy connection string
5. Replace `<username>` and `<password>` in `MONGODB_URI`

### Images → Cloudinary

1. Sign up at [cloudinary.com](https://cloudinary.com) (free tier: 25GB storage)
2. Dashboard shows your `Cloud Name`, `API Key`, `API Secret`

---

## Architecture Notes

### Security
- Passwords hashed with **bcryptjs** (12 salt rounds)
- JWT tokens stored in **localStorage** (consider httpOnly cookies for higher security needs)
- All item routes scoped to `req.user._id` — users cannot access other users' data
- Rate limiting: 200 req/15min globally, 20 req/15min on auth routes
- Helmet sets security headers; CORS restricts origins

### Performance
- MongoDB indexes on `userId + createdAt`, `userId + type`, full-text search on `content + tags`
- Debounced search (300ms) prevents excessive API calls
- Optimistic UI for star/delete — UI updates instantly, reverts on failure
- Cloudinary auto-transforms images to WebP with quality:auto
- Vite code-splits vendor and utils chunks separately

### Scalability Path
- Swap regex search for **MongoDB Atlas Search** (Lucene) for relevance scoring
- Add **Redis** caching layer for frequent queries
- Extract image processing to a queue worker (BullMQ)
- Add **refresh tokens** + httpOnly cookies for production auth
- Add **React Query** or **SWR** for advanced caching and background refetch

---

## License

MIT © Smart Save
