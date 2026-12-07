# COMP 3123 Assignment 2: Employee Management (MERN)

**Student:** Hooman Abedi (101570367)
**Course:** COMP 3123 Full Stack Development I

A full-stack employee management app. Users sign up, log in, and manage **their own** employees (create, view, update, delete, search) with profile pictures.

| Layer | Technology |
| --- | --- |
| Frontend | React 18 (Vite), React Router 6, React-Bootstrap 5, Axios, Context API + hooks |
| Backend | Node.js, Express 4, Mongoose 8, JWT, bcryptjs, Helmet, express-rate-limit, express-validator, Multer, Morgan |
| Database | MongoDB 7 (database `comp3123_assignment2`) |
| DevOps | Docker, Docker Compose (mongo, mongo-express, backend, frontend) |

> The frontend uses **Vite** instead of create-react-app (CRA is deprecated). Env variables are prefixed `VITE_` and read with `import.meta.env`.

---

## Architecture

```
 Browser (React SPA, :3000)
     │  Axios (Authorization: Bearer <JWT>, multipart/form-data for pictures)
     ▼
 Express API (:8080)  ── /api/v1/user, /api/v1/emp, /uploads (static images), /health
     │  Mongoose
     ▼
 MongoDB (mongo:27017, internal network only)  ◄── mongo-express (:8081, DB viewer)
```

* The React app never talks to MongoDB; only the backend does.
* Every employee query is filtered by `owner = <user id from verified JWT>`.
* Images are saved to disk (`backend/uploads`, a Docker volume). MongoDB stores only the path, e.g. `/uploads/3f1c…​.png`.

## Project structure

```
.
├── docker-compose.yml        # mongo, mongo-express, backend, frontend
├── .env.example              # variables for docker compose
├── postman/                  # updated Postman collection
├── backend/
│   ├── Dockerfile  .env.example
│   └── src/
│       ├── server.js  app.js
│       ├── config/db.js
│       ├── models/User.js  Employee.js
│       ├── middleware/auth.js  upload.js  validate.js  errorHandler.js
│       ├── routes/user.routes.js  employee.routes.js
│       ├── controllers/user.controller.js  employee.controller.js
│       └── utils/logger.js  AppError.js
└── frontend/
    ├── Dockerfile  nginx.conf  .env.example
    └── src/
        ├── api/client.js  auth.js  employees.js     # shared Axios instance + interceptors
        ├── context/AuthContext.jsx  ToastContext.jsx
        ├── components/AppNavbar, ProtectedRoute, PublicOnlyRoute, EmployeeTable,
        │             EmployeeForm, Avatar, ConfirmDeleteModal
        ├── pages/Login, Signup, EmployeeList, AddEmployee, EmployeeDetails, EditEmployee, NotFound
        ├── hooks/useDebounce.js
        └── utils/session.js  errors.js  format.js  validators.js
```

---

## Setup

### Option A: Docker Compose (recommended)

```bash
git clone <your-repo-url>
cd 101570367_comp3123_assignment2
cp .env.example .env          # then edit JWT_SECRET and ME_PASSWORD
docker compose up --build
```

| Service | URL |
| --- | --- |
| React app | http://localhost:3000 |
| API | http://localhost:8080 |
| Health check | http://localhost:8080/health |
| mongo-express | http://localhost:8081 (login with `ME_USERNAME` / `ME_PASSWORD`) |

Stop with `docker compose down` (add `-v` to also delete the database, uploads and logs volumes).

### Option B: Run locally

Requires Node 18+ and a local MongoDB on port 27017.

```bash
# Backend
cd backend
cp .env.example .env          # set JWT_SECRET
npm install
npm run dev                   # http://localhost:8080

# Frontend (second terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:3000
```

### Running the API tests

Import `postman/COMP3123_Assignment2.postman_collection.json` into Postman. Run the folders in order (0 → 4). For requests with a `profile_picture` field, choose a file in **Body → form-data**. To see the **429** rate-limit response, run "Login wrong password" 11+ times (Collection Runner, 12 iterations).

---

## Configuration

### Backend (`backend/.env`, or `environment:` in compose)

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | API port | `8080` |
| `MONGODB_URI` | Mongo connection string | local: `mongodb://localhost:27017/comp3123_assignment2`; compose: `mongodb://mongo:27017/comp3123_assignment2` |
| `JWT_SECRET` | Secret used to sign JWTs (**required**) | long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated, no wildcard | `http://localhost:3000` |
| `AUTH_RATE_LIMIT_MAX` | Max login/signup attempts per window | `10` |
| `AUTH_RATE_LIMIT_WINDOW_MIN` | Rate limit window in minutes | `15` |
| `MAX_UPLOAD_MB` | Max profile picture size | `2` |
| `NODE_ENV` | `development` / `production` | `development` |

### Frontend (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Backend base URL used by the browser, e.g. `http://localhost:8080`. Public: never put secrets here. |

### Docker Compose (root `.env`)

`JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `VITE_API_URL`, `ME_USERNAME`, `ME_PASSWORD`, `AUTH_RATE_LIMIT_MAX`, `MAX_UPLOAD_MB`. Compose refuses to start if `JWT_SECRET` or the mongo-express credentials are missing.

---

## API

Base URL: `http://localhost:8080`. Errors always use `{ "status": false, "message": "...", "errors"?: [{ "field", "message" }] }`.

| # | Method | Endpoint | Auth | Success | Notes |
| --- | --- | --- | --- | --- | --- |
| 1 | POST | `/api/v1/user/signup` | – | 201 | `{ username, email, password }` → `{ message, user_id }`. 409 if username/email taken. |
| 2 | POST | `/api/v1/user/login` | – | 200 | `{ username \| email, password }` → `{ message, jwt_token, user }`. 401 on bad credentials. |
| 3 | GET | `/api/v1/emp/employees` | JWT | 200 | Current user's employees only. |
| 4 | POST | `/api/v1/emp/employees` | JWT | 201 | `multipart/form-data`: `first_name, last_name, email, position, salary, date_of_joining, department, profile_picture?` |
| 5 | GET | `/api/v1/emp/employees/:eid` | JWT | 200 | 404 not found, 403 owned by another user, 400 invalid id. |
| 6 | PUT | `/api/v1/emp/employees/:eid` | JWT | 200 | `multipart/form-data`, any subset of fields, optional new `profile_picture`, optional `remove_picture=true`. |
| 7 | DELETE | `/api/v1/emp/employees?eid=xxx` | JWT | 204 | Also deletes the stored image file. |
| 8 | GET | `/api/v1/emp/employees/search?department=&position=` | JWT | 200 | Case-insensitive partial match, owner only, `[]` when nothing matches, 400 if both empty. |
| – | GET | `/health` | – | 200 | `{ status: "ok", db: "connected", uptime, timestamp }` (503 if DB down). |
| – | GET | `/uploads/<file>` | – | 200 | Static profile pictures. |

Status codes used: 200, 201, 204, 400, 401, 403, 404, 409, 429, 500.

### Profile picture upload

* Field name `profile_picture`; JPEG, PNG or WebP only; max 2 MB (`MAX_UPLOAD_MB`).
* The MIME type **and** the file's magic bytes are checked, so a renamed `.exe`/`.html` is rejected with 400.
* Stored with a random UUID name and an extension derived from the verified type; the original filename is never used (no path traversal).
* Replacing or removing a picture, or deleting the employee, deletes the old file. Files from rejected requests are cleaned up.
* `GET` list, single and search responses include `profile_picture` (relative path); the frontend prefixes `VITE_API_URL`.

---

## Authentication and authorization

1. **Signup:** password validated (8-64 chars, at least one letter and one number) and hashed with bcrypt (12 rounds).
2. **Login:** username or email + password. Returns a JWT signed with `JWT_SECRET` (payload: user id + username, expires in `JWT_EXPIRES_IN`).
3. **Frontend storage:** the token and basic user info are saved in `localStorage` (so the session survives refresh) and held in `AuthContext`. The token is never logged.
4. **Sending the token:** a request interceptor on the shared Axios instance adds `Authorization: Bearer <token>`.
5. **401 handling:** a response interceptor clears the session on any 401 from a protected endpoint and fires an `auth:expired` event; `AuthContext` redirects to `/login` with a message. Tokens past their `exp` are also discarded on load and checked every 30 s.
6. **Ownership:** the backend reads the user id only from the verified JWT. Every query filters by `owner`; a client-supplied user id is never trusted. Accessing another user's employee returns 403.

**localStorage vs httpOnly cookies:** localStorage is simple and works across origins, but any injected script (XSS) could read the token. An `httpOnly; Secure; SameSite` cookie hides the token from JavaScript, but then the API needs CSRF protection and a same-site deployment. This project mitigates XSS risk by rendering all data through React (auto-escaped), using short-lived tokens and Helmet headers.

## Security summary

* Passwords hashed with bcrypt; password never returned (`select: false`).
* JWT auth middleware on every `/api/v1/emp` route.
* **Helmet** security headers; `crossOriginResourcePolicy: cross-origin` so the React app can load `/uploads` images.
* **Rate limiting** on login and signup (10 per 15 min by default) with a JSON 429 the UI displays.
* **Input validation** (express-validator) on bodies, params and queries; search input is regex-escaped; bodies limited to 100 kb.
* **CORS** limited to `CORS_ORIGIN` (no wildcard), `Authorization` header allowed.
* **Uploads** restricted by type, magic bytes and size; random names; served with `nosniff`.
* **Secrets** only in env variables; `.env` files are git-ignored; `.env.example` files are provided.
* MongoDB is not published to the host in Docker.

## Frontend

| Route | Access | Screen |
| --- | --- | --- |
| `/login`, `/signup` | public (logged-in users are redirected to `/employees`) | Auth forms |
| `/employees` | protected | Employee table + debounced search (department / position) + clear |
| `/employees/add` | protected | Add form with picture preview |
| `/employees/:id` | protected | Details page with picture |
| `/employees/:id/edit` | protected | Pre-filled update form, replace/remove picture |
| `*` | any | Not Found |

* **State/session:** `AuthContext` (token, user, login, logout) and `ToastContext` (success/error toasts).
* **Axios:** `src/api/client.js` creates one instance with `baseURL = VITE_API_URL + /api/v1`, a request interceptor (Bearer token) and a response interceptor (401 → logout).
* **Forms:** controlled components, client validation that mirrors the backend, field-level messages, submit buttons disabled while pending.
* **States:** loading spinners, "No employees yet" and "No employees match your search" empty states, error alerts with Retry.
* **Formatting:** salaries as CAD currency, dates as `Aug 15, 2024`.
* **Logout:** clears token and user and navigates with `replace`, so the Back button cannot show protected pages.
* **Responsive:** Bootstrap grid; the employee table turns into stacked cards under 768 px.

## Logging and health check

* `backend/logs/access.log`: HTTP access log (Morgan "combined": method, URL, status, size, user agent).
* `backend/logs/app.log`: app events (startup, DB connection, signups/logins by username, warnings, 5xx stack traces).
* **Not logged:** request bodies, passwords, the `Authorization` header, JWTs or `JWT_SECRET`.
* In Docker, logs are in the `logs_data` volume: `docker compose exec backend tail -f logs/access.log`.
* Health: `GET http://localhost:8080/health` → `200 {"status":"ok","db":"connected",...}`. Used by the backend Docker `HEALTHCHECK` and by compose `depends_on`.

## Testing and screenshots

All screenshots are in [`screenshots/`](screenshots). Testing was done through the React UI and with the Postman collection in [`postman/`](postman). Two users were used to prove access control (`alice`/`bob` in the UI, `carol`/`dave` in Postman).

### MongoDB data (mongo-express)

**employees collection in comp3123_assignment2**

![employees collection in comp3123_assignment2](screenshots/mongodb-01-employees.png)

### React app: CRUD

**Sign up**

![Sign up](screenshots/react-01-signup.png)

**Empty state after first login**

![Empty state after first login](screenshots/react-02-empty-list.png)

**Add employee with picture preview**

![Add employee with picture preview](screenshots/react-03-add-employee.png)

**View employee details**

![View employee details](screenshots/react-04-view-details.png)

**Employee list with photo thumbnails**

![Employee list with photo thumbnails](screenshots/react-05-list.png)

**Update employee (pre-filled form)**

![Update employee (pre-filled form)](screenshots/react-06-update.png)

**Delete confirmation**

![Delete confirmation](screenshots/react-07-delete-confirm.png)

**Upload rejected: file larger than 2 MB (client check)**

![Upload rejected: file larger than 2 MB (client check)](screenshots/react-08-upload-too-large.png)

**Upload rejected: not a real image (backend check)**

![Upload rejected: not a real image (backend check)](screenshots/react-09-upload-invalid.png)

### React app: search

**Search by department**

![Search by department](screenshots/search-01-department.png)

**Search by position**

![Search by position](screenshots/search-02-position.png)

**Search with no results**

![Search with no results](screenshots/search-03-no-results.png)

### Access control (second user)

**User bob cannot see alice's employees**

![User bob cannot see alice's employees](screenshots/access-01-bob-empty.png)

### Postman API tests

Key results are shown below. Every request in the collection has a screenshot in `screenshots/postman-*.png`.

| # | Request | Result |
|---|---|---|
| 0 | Health check | 200 |
| 1 | Signup | 201 |
| 2 | Signup duplicate | 409 |
| 3 | Signup invalid data | 400 |
| 4 | Login with username | 200 + JWT |
| 5 | Login with email | 200 |
| 6 | Login wrong password | 401 |
| 7 | Create employee with picture | 201 |
| 8 | Create employee, no picture | 201 |
| 9 | Create, missing fields | 400 |
| 10 | Create, duplicate email | 409 |
| 11 | Upload invalid file | 400 |
| 12 | List employees | 200 |
| 13 | Get by id | 200 |
| 14 | Get invalid id | 400 |
| 15 | Search by department | 200 |
| 16 | Search by position | 200 |
| 17 | Search department + position | 200 |
| 18 | Search no match | 200 [] |
| 19 | Search regex escaped | 200 [] |
| 20 | Search without params | 400 |
| 21 | Update + replace picture | 200 |
| 22 | No token | 401 |
| 23 | Invalid token | 401 |
| 24 | Signup user B | 201 |
| 25 | Login user B | 200 |
| 26 | User B list | 200 [] |
| 27 | User B search | 200 [] |
| 28 | User B get A's employee | 403 |
| 29 | User B update A's employee | 403 |
| 30 | User B delete A's employee | 403 |
| 31 | Delete employee | 204 |
| 32 | Get deleted employee | 404 |
| 33 | Delete without eid | 400 |
| 34 | Rate limit (repeated failed logins) | 429 |

**Login returns a JWT**

![Login returns a JWT](screenshots/postman-04-login-username-200.png)

**Create employee with profile picture**

![Create employee with profile picture](screenshots/postman-07-create-with-picture-201.png)

**List employees**

![List employees](screenshots/postman-12-list-employees-200.png)

**Search by department**

![Search by department](screenshots/postman-15-search-department-200.png)

**Update employee and replace picture**

![Update employee and replace picture](screenshots/postman-21-update-replace-picture-200.png)

**Invalid image rejected**

![Invalid image rejected](screenshots/postman-11-upload-invalid-file-400.png)

**Another user's employee: 403**

![Another user's employee: 403](screenshots/postman-28-user-b-get-a-employee-403.png)

**Delete employee: 204**

![Delete employee: 204](screenshots/postman-31-delete-employee-204.png)

**Rate limit: 429**

![Rate limit: 429](screenshots/postman-34-rate-limit-429.png)

## Known limitations

* `/uploads` images are public to anyone who knows the random file name (names are unguessable UUIDs, but there is no per-request auth on images).
* The JWT is stored in `localStorage` (see trade-off above); there is no refresh token, so users log in again after `JWT_EXPIRES_IN`.
* The rate limiter uses in-memory storage, so limits reset when the backend restarts and are not shared across multiple instances.
