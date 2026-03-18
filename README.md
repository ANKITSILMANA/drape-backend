# DRAPE — E-Commerce Clothing Store

A full-stack e-commerce clothing store built with React, Node.js, Express, and Supabase.

---

## Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Frontend   | React 18, Tailwind CSS, React Router v6 |
| Backend    | Node.js, Express.js                |
| Database   | Supabase (PostgreSQL)              |
| Auth       | JWT (custom, Supabase-stored users)|
| State      | React Context + localStorage (cart)|

---

## Project Structure

```
ecommerce/
├── backend/
│   ├── config/
│   │   ├── database.js           ← Swap DB here (one line)
│   │   ├── supabase.js
│   │   └── adapters/
│   │       └── supabaseAdapter.js  ← All raw DB calls
│   ├── services/                 ← Business logic layer
│   │   ├── authService.js
│   │   ├── productService.js
│   │   ├── orderService.js
│   │   └── userService.js
│   ├── controllers/              ← HTTP request handlers
│   ├── routes/                   ← Express route definitions
│   ├── middleware/               ← JWT auth, error handler
│   └── server.js
│
├── frontend/src/
│   ├── components/
│   │   ├── common/               ← Navbar, Footer, Spinner, ProtectedRoute
│   │   ├── product/              ← ProductCard, ProductGrid
│   │   └── cart/                 ← CartItem
│   ├── pages/                    ← Home, Products, Details, Cart, Checkout, Auth
│   ├── admin/                    ← Admin Login, Layout, Dashboard, Products, Orders, Users
│   ├── context/                  ← AuthContext, CartContext
│   ├── services/                 ← API call wrappers
│   └── App.jsx                   ← All routes
│
└── supabase_setup.sql            ← Run this in Supabase SQL Editor
```

---

## Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd ecommerce

# Install root dev dependencies
npm install

# Install all dependencies (backend + frontend)
npm run install:all
```

### 2. Supabase Setup

1. Go to [supabase.com](https://supabase.com) → Create a new project
2. In your project, go to **SQL Editor** → **New Query**
3. Paste the entire contents of `supabase_setup.sql` and click **Run**
4. This will create all tables and seed 12 sample products + 1 admin user

### 3. Configure Backend

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and fill in:

```env
PORT=5000
NODE_ENV=development

# Get these from Supabase: Settings > API
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...  ← Use the service_role key (not anon)

JWT_SECRET=your-long-random-secret-string-here
JWT_EXPIRES_IN=7d

FRONTEND_URL=http://localhost:3000
```

### 4. Configure Frontend

```bash
cd frontend
cp .env.example .env
```

Open `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 5. Run the App

From the project root:
```bash
npm run dev
```

Or run separately:
```bash
# Terminal 1
npm run dev:backend   # Starts on http://localhost:5000

# Terminal 2
npm run dev:frontend  # Starts on http://localhost:3000
```

---

## Default Credentials

### Admin
- **URL:** http://localhost:3000/admin/login
- **Email:** admin@drape.com
- **Password:** admin123

> ⚠️ Change this password immediately in production!

### Customers
Register at: http://localhost:3000/register

---

## API Endpoints

### Auth
| Method | Endpoint              | Access  | Description          |
|--------|-----------------------|---------|----------------------|
| POST   | /api/auth/register    | Public  | Register user        |
| POST   | /api/auth/login       | Public  | User login           |
| POST   | /api/auth/admin/login | Public  | Admin login          |
| GET    | /api/auth/profile     | Auth    | Get current user     |

### Products
| Method | Endpoint           | Access  | Description           |
|--------|--------------------|---------|-----------------------|
| GET    | /api/products      | Public  | List (filter/paginate)|
| GET    | /api/products/:id  | Public  | Get one product       |
| POST   | /api/products      | Admin   | Create product        |
| PUT    | /api/products/:id  | Admin   | Update product        |
| DELETE | /api/products/:id  | Admin   | Delete product        |

### Orders
| Method | Endpoint                  | Access | Description          |
|--------|---------------------------|--------|----------------------|
| POST   | /api/orders               | Auth   | Create order         |
| GET    | /api/orders/my-orders     | Auth   | User's orders        |
| GET    | /api/orders/:id           | Auth   | Single order         |
| GET    | /api/orders               | Admin  | All orders           |
| PUT    | /api/orders/:id/status    | Admin  | Update status        |

### Users (Admin)
| Method | Endpoint        | Access | Description    |
|--------|-----------------|--------|----------------|
| GET    | /api/users      | Admin  | All users      |
| DELETE | /api/users/:id  | Admin  | Delete user    |

### Admin Stats
| Method | Endpoint          | Access | Description            |
|--------|-------------------|--------|------------------------|
| GET    | /api/admin/stats  | Admin  | Products/orders/revenue|

---

## Switching Databases

The database layer is fully abstracted. To switch from Supabase to PostgreSQL:

1. Create `backend/config/adapters/postgresAdapter.js` with the same method signatures as `supabaseAdapter.js`
2. In `backend/config/database.js`, change one line:

```js
// Before:
const adapter = require('./adapters/supabaseAdapter');

// After:
const adapter = require('./adapters/postgresAdapter');
```

That's it. Zero changes to services, controllers, or routes.

---

## Features Summary

### User
- Register / Login / Logout with JWT
- Browse products with category filters + search + pagination
- Product details page
- Add to cart, update quantity, remove (localStorage cart)
- Checkout creates a real order in DB (login required)

### Admin
- Separate admin login at `/admin/login`
- Dashboard with live stats (products, orders, users, revenue)
- Full product CRUD (add, edit, delete)
- View all orders, update order status
- View and delete users
- Role-based JWT middleware protects all admin endpoints

---

## Environment Variables Reference

### Backend (`backend/.env`)
```
PORT                     Express server port (default: 5000)
NODE_ENV                 development | production
SUPABASE_URL             Your Supabase project URL
SUPABASE_ANON_KEY        Supabase anon key
SUPABASE_SERVICE_ROLE_KEY Supabase service role key (server-side only)
JWT_SECRET               Secret for signing JWTs (keep this strong!)
JWT_EXPIRES_IN           Token expiry (default: 7d)
FRONTEND_URL             Frontend URL for CORS (default: http://localhost:3000)
```

### Frontend (`frontend/.env`)
```
REACT_APP_API_URL        Backend API base URL (default: http://localhost:5000/api)
```

---

## Production Deployment Notes

1. Set `NODE_ENV=production` in backend
2. Set `REACT_APP_API_URL` to your deployed backend URL
3. Update `FRONTEND_URL` in backend `.env` to your deployed frontend URL
4. Use a strong, random `JWT_SECRET` (32+ characters)
5. Change the admin password from `admin123`
6. Consider enabling Supabase RLS policies for extra security

---

## Generating a New Admin Password Hash

If you need to create an admin with a different password:

```bash
cd backend
node -e "const b=require('bcryptjs'); b.hash('YOUR_PASSWORD',12).then(console.log)"
```

Then update the hash in `supabase_setup.sql` and re-run the INSERT.
