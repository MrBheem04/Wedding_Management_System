# Migration Notes & API Documentation

This document contains full details of the migration from the Python Flask codebase to the MERN stack.

---

## 1. File Mappings & Architectural Decisions

| Original Python File | MERN Version Target File | Decisions & Rationale |
| :--- | :--- | :--- |
| `app.py` | `backend/src/server.js` | Express app bootloader. Handled database connections and initiated database seeding check on startup. |
| `config.py` | `backend/.env` & `backend/src/config/constants.js` | Loaded environment variables. Converted to dotenv and single source constants export for type-safe environment references. |
| `wedding_v2/__init__.py` | `backend/src/server.js` | Modular blueprints registrations. Converted to Express router mounts (`app.use('/api/*', ...)`). |
| `wedding_v2/models.py` | `backend/src/models/*` | SQLAlchemy ORM tables converted to Mongoose Schema collections with references (`mongoose.Schema.Types.ObjectId`). |
| `wedding_v2/routes/auth.py` | `backend/src/controllers/auth.controller.js` & `backend/src/routes/auth.routes.js` | Login + OTP 2FA flow. Converted cookie-based session verification into stateless JWT access (15m) + refresh (7d) tokens. |
| `wedding_v2/routes/admin.py` | `backend/src/controllers/admin.controller.js` & `backend/src/routes/admin.routes.js` | Admin dashboard analytics and catalog moderation. Aggregations conducted via Mongoose pipeline operators. |
| `wedding_v2/routes/customer.py` | `backend/src/controllers/customer.controller.js` & `backend/src/routes/customer.routes.js` | Customer dashboard metrics, vendor hires, and digital e-invitation builder. |
| `wedding_v2/routes/owner.py` | `backend/src/controllers/owner.controller.js` & `backend/src/routes/owner.routes.js` | Hall registration and booking views for banquet partners. |
| `wedding_v2/routes/vendor.py` | `backend/src/controllers/vendor.controller.js` & `backend/src/routes/vendor.routes.js` | Vendor dashboard profile setup and scheduling tables. |
| `wedding_v2/routes/main.py` | `backend/src/controllers/main.controller.js` & `backend/src/routes/main.routes.js` | Shared public search, geographic location lists, sub-event timeline management, and booking payment checkout. |
| `seed_locations.py` | `backend/src/services/seeder.service.js` | Populates geographic states -> districts -> mandals hierarchy in MongoDB. |
| `seed_inspiration.py` | `backend/src/services/seeder.service.js` | Seeds visual mockups for landing slide views. |

---

## 2. API Endpoints Documentation

### Authentication (`/api/auth`)
* `POST /register`: Registers a new user. Expects `{ name, email, password, role }`.
* `POST /login`: Initiates login credentials verification. For Admins, returns token payload immediately. For other roles, generates a 6-digit 2FA OTP code and returns `{ status: 'otp_required', tempUserId }`.
* `POST /verify-otp`: Completes 2FA verification. Expects `{ tempUserId, otp }`. Returns access and refresh tokens.
* `POST /resend-otp`: Dispatches a new OTP. Expects `{ tempUserId }`.
* `POST /forgot-password`: Generates reset OTP and logs/sends to email. Expects `{ email }`.
* `POST /verify-reset-otp`: Verifies password-recovery OTP. Expects `{ email, otp }`.
* `POST /reset-password`: Commits new password. Expects `{ email, otp, password }`.
* `POST /refresh`: Grants a new short-lived access token. Expects `{ refreshToken }`.
* `POST /logout` (Protected): Clears user session refresh token in database.

### Public Directory & Main (`/api/main`)
* `GET /landing`: Fetches top halls, vendors, and gallery slides.
* `GET /halls/search`: Searches approved banquet halls. Supports filters `location`, `max_price`, `min_capacity`, `stateId`, `districtId`, `mandalId`.
* `GET /hall/:id`: Details of a specific banquet hall, reviews, caterings, and decorations.
* `GET /catering`: Lists preset catering packages.
* `POST /catering/custom` (Protected): Creates and returns a customized menu package ID. Expects `{ custom_price, custom_items }`.
* `GET /decoration`: Lists stages.
* `GET /vendors`: Lists approved vendors, optional filter `category`.
* `GET /states`: States list.
* `GET /districts/:stateId`: Districts list in state.
* `GET /mandals/:districtId`: Mandals list in district.
* `GET /invitation/:id`: Guest e-invite viewer template.

### Booking & Events Timeline (Protected, `/api/main`)
* `GET /notifications`: Lists user notifications and unread counts.
* `POST /notifications/read-all`: Marks all notifications as read.
* `POST /notifications/read/:id`: Marks single notification as read, returns redirection link.
* `GET /events`: Lists timelines, guest sums, and total spent.
* `POST /events/add`: Schedules new sub-event. Expects `{ name, eventType, date, time, location, guestCount, budget, notes }`.
* `PUT /events/:id`: Edits sub-event.
* `DELETE /events/:id`: Deletes sub-event.
* `POST /profile/edit`: Updates profile name and uploads new avatar file.
* `POST /booking/create`: Submits a booking request. Expects `{ hallId, bookingDate, cateringId, decorationId, functionType, hostNames }`.
* `GET /booking/:id`: Fetch booking billing details and total sum.
* `POST /booking/:id/cancel`: Cancels booking.
* `POST /booking/:id/process-payment`: Logs payment confirmation. Expects `{ amount, paymentMethod }`.
* `PUT /booking/:id/edit`: Evaluates date conflict and calculates price differences for edits. If price increases, returns `payment_required` status with additional charge details.
* `POST /booking/:id/process-edit-payment`: Commits modified booking details after successful payment of additional charges. Expects `{ proposedChanges, additionalCharge, paymentMethod }`.

---

## 3. Installation & Setup Guide

### Prerequisites
* **Node.js**: Version 18+ recommended.
* **MongoDB**: A running local MongoDB community database (`mongodb://localhost:27017`) or MongoDB Atlas URI.

### Backend Setup
1. Open terminal and navigate to the backend folder:
   ```bash
   cd mern-version/backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Setup environment variables:
   Copy `.env.example` to `.env` and adjust the variables (especially `MONGODB_URI` and SMTP details if testing real emails).
4. Run the database seeder:
   ```bash
   npm run seed
   ```
   *Note: Seeding also triggers automatically on server startup if the database is detected empty.*
5. Boot development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Open terminal and navigate to the frontend folder:
   ```bash
   cd mern-version/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start Vite dev server:
   ```bash
   npm run dev
   ```
4. Access the web application:
   Open your browser at `http://localhost:3000`. The Vite server is configured to proxy all `/api` requests to the backend at port 5001.

### Default Seeded Accounts for Testing:
* **Admin**: `admin@example.com` / `admin123`
* **Customer**: `customer@example.com` / `customer123`
* **Hall Owner**: `owner@example.com` / `owner123`
* **Vendor**: `vendor@example.com` / `vendor123`
