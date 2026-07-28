# JobPortal — MERN Job Portal

A full-stack job portal where **students** browse and apply to jobs, and **recruiters** post openings and manage applicants. Built with the MERN stack, JWT authentication and Tailwind CSS.

![Stack](https://img.shields.io/badge/stack-MERN-green) ![License](https://img.shields.io/badge/license-MIT-blue)

---

## Project Overview

JobPortal is a role-based hiring platform with two kinds of users:

| Role | What they can do |
| --- | --- |
| **Student** | Register, browse & search jobs, view job details, apply in one click, track application status |
| **Recruiter** | Register, post jobs, edit/delete their own jobs, view applicants, accept or reject candidates |

The backend is a REST API built with Express and MongoDB. The frontend is a React single-page app built with Vite. Authentication uses JSON Web Tokens stored in the browser's `localStorage`, with role checks enforced on **both** the client (for UX) and the server (for real security).

---

## Features

### Authentication
- Register as a student or a recruiter
- Login with email + password
- Passwords hashed with **bcrypt** (never stored in plain text)
- **JWT** tokens with configurable expiry
- Session survives page refresh (validated against `GET /api/auth/me`)
- Automatic logout + redirect when a token expires

### Students
- Browse all jobs with pagination
- Search by keyword (title, company, description)
- Filter by location, job type and minimum salary
- Sort by newest, or by salary ascending/descending
- View full job details
- One-click apply
- **Duplicate applications are impossible** — blocked by a controller check *and* a unique database index
- Track every application and its status

### Recruiters
- Post a new job
- Edit and delete jobs — **only your own** (ownership enforced server-side)
- Dashboard showing every job with a live applicant count
- View applicants with their profile, phone and skills
- Move an application through `pending → reviewed → accepted → rejected`
- Deleting a job also removes its applications (no orphan records)

### Everyone
- Editable profile (name, phone, bio, skills)
- Fully responsive layout (mobile hamburger menu)
- Friendly loading, empty and error states on every page
- Clean JSON errors from the API — no HTML stack traces

---

## Tech Stack

**Frontend**
- React 18
- Vite 5
- React Router v6
- Axios (with request/response interceptors)
- Tailwind CSS 3

**Backend**
- Node.js
- Express 4
- MongoDB + Mongoose 8
- jsonwebtoken
- bcryptjs
- cors
- dotenv
- nodemon (dev)

---

## Folder Structure

```
Job Portal/
├── backend/
│   ├── config/
│   │   └── db.js                     # MongoDB connection
│   ├── controllers/                  # The actual logic for each route
│   │   ├── authController.js         # register, login, me, updateProfile
│   │   ├── jobController.js          # job CRUD + search
│   │   └── applicationController.js  # apply, my applications, applicants
│   ├── middleware/
│   │   ├── authMiddleware.js         # protect (JWT) + authorize (roles)
│   │   └── errorMiddleware.js        # notFound + central error handler
│   ├── models/                       # Mongoose schemas
│   │   ├── User.js
│   │   ├── Job.js
│   │   └── Application.js
│   ├── routes/                       # URL → controller wiring
│   │   ├── authRoutes.js
│   │   ├── jobRoutes.js
│   │   └── applicationRoutes.js
│   ├── utils/
│   │   └── generateToken.js          # signs JWTs
│   ├── .env                          # your secrets (git-ignored)
│   ├── .env.example                  # template to copy
│   ├── nodemon.json                  # dev auto-restart config
│   ├── package.json
│   └── server.js                     # app entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js              # shared Axios instance + interceptors
│   │   ├── components/               # reusable UI pieces
│   │   │   ├── Alert.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── JobCard.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx    # route guard (login + role)
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # global logged-in user state
│   │   ├── pages/                    # one file per screen
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Jobs.jsx
│   │   │   ├── JobDetails.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── AppliedJobs.jsx
│   │   │   ├── NotFound.jsx
│   │   │   ├── Unauthorized.jsx
│   │   │   └── recruiter/
│   │   │       ├── PostJob.jsx
│   │   │       ├── EditJob.jsx
│   │   │       ├── RecruiterJobs.jsx
│   │   │       └── Applicants.jsx
│   │   ├── utils/
│   │   │   └── helpers.js            # formatting + shared constants
│   │   ├── App.jsx                   # all routes live here
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Tailwind + custom classes
│   ├── .env                          # VITE_API_URL (git-ignored)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
└── README.md
```

### What each folder does

| Folder | Purpose |
| --- | --- |
| `backend/config` | Setup code that runs once at startup (the DB connection) |
| `backend/models` | The shape of your data — what a User, Job and Application look like in MongoDB |
| `backend/controllers` | The business logic. "What should happen when someone applies to a job?" |
| `backend/routes` | The URL map. Connects `POST /api/jobs` to `createJob` |
| `backend/middleware` | Code that runs *between* the request and the controller — auth checks, error handling |
| `backend/utils` | Small reusable helpers that don't belong anywhere else |
| `frontend/src/api` | One configured Axios client so no component repeats the base URL or the token |
| `frontend/src/components` | Small UI pieces reused across several pages |
| `frontend/src/context` | App-wide state (the logged-in user) without prop drilling |
| `frontend/src/pages` | One component per screen, matched to a route in `App.jsx` |
| `frontend/src/utils` | Formatting functions and constants shared by pages |

---

## Installation

**Prerequisites:** Node.js 18+, npm, and MongoDB (local install or a free MongoDB Atlas cluster).

```bash
git clone <your-repo-url>
cd "Job Portal"
```

Install the backend:

```bash
cd backend && npm install
```

Install the frontend:

```bash
cd frontend && npm install
```

---

## Running on macOS (step by step)

Tested on macOS (Apple Silicon, M-series) with Homebrew. If you are on Windows or Linux, skip to [Run Commands](#run-commands).

### Step 1 — Install Homebrew

Homebrew is the package manager for macOS. Check whether you already have it:

```bash
brew --version
```

If it says `command not found`, install it:

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### Step 2 — Install Node.js

```bash
brew install node
```

Verify (you need version 18 or higher):

```bash
node -v && npm -v
```

### Step 3 — Install MongoDB

MongoDB is not in the main Homebrew list, so first add MongoDB's official tap:

```bash
brew tap mongodb/brew
```

**Homebrew 6 and newer** blocks formulas from third-party taps until you trust them. Run this — if you are on an older Homebrew it will simply say the command does not exist, which is fine:

```bash
brew trust mongodb/brew
```

Now install:

```bash
brew install mongodb-community
```

### Step 4 — Start MongoDB

```bash
brew services start mongodb-community
```

This registers MongoDB as a background service, so it **starts automatically every time you log in to your Mac**. You only ever run this once.

Confirm it is listening on port 27017:

```bash
brew services list
```

You should see `mongodb-community  started`.

### Step 5 — Install the project dependencies

```bash
cd "Job Portal/backend" && npm install
```

```bash
cd "Job Portal/frontend" && npm install
```

### Step 6 — Create the `.env` files

```bash
cd "Job Portal/backend" && cp .env.example .env
```

```bash
cd "Job Portal/frontend" && cp .env.example .env
```

The defaults work as-is for local development. Change `JWT_SECRET` in `backend/.env` before deploying anywhere public.

### Step 7 — Start both servers

You need **two terminals running at the same time**. Each one must be inside the correct subfolder — there is no `package.json` at the project root, so `npm run dev` fails there.

**Terminal 1 — backend:**

```bash
cd "Job Portal/backend" && npm run dev
```

Wait for both lines:

```
🚀 Server running in development mode on http://localhost:5001
✅ MongoDB connected: 127.0.0.1
```

**Terminal 2 — frontend:**

```bash
cd "Job Portal/frontend" && npm run dev
```

Wait for:

```
➜  Local:   http://localhost:5173/
```

### Step 8 — Open the app

Go to **http://localhost:5173**

Leave both terminals open while you work. Closing one stops that server.

### Step 9 — Create your first accounts

The database starts empty, so there are no jobs to browse yet. Jobs can only be created by a recruiter.

1. Click **Register**, choose **Recruiter**, and create an account
2. Click **Post Job** and fill in the form (the description must be at least 10 characters)
3. Click **Logout**, then **Register** again — this time choose **Student**, with a *different* email
4. Click **Browse Jobs** — the job you posted now appears
5. Open it and click **Apply Now**
6. Log back in as the recruiter and open **My Jobs → Applicants** to accept or reject the candidate

---

## Troubleshooting on macOS

### `Network Error` in the browser

The frontend cannot reach the backend. It is almost never a code problem.

1. Check the backend terminal is running and shows `✅ MongoDB connected`
2. Test the API directly:

```bash
curl http://localhost:5001/
```

Expected: `{"success":true,"message":"Job Portal API is running 🚀"}`

3. Confirm the ports in `frontend/.env` and `backend/.env` match each other

### `Error: listen EADDRINUSE: address already in use :::5001`

Another program already holds that port. Find it:

```bash
lsof -iTCP:5001 -sTCP:LISTEN -n -P
```

Stop it:

```bash
kill $(lsof -tiTCP:5001 -sTCP:LISTEN)
```

Swap `5001` for `5173` to do the same for the frontend.

> **Why the project uses port 5001, not 5000:** on macOS, port 5000 is occupied by the **AirPlay Receiver** service (it shows up as `ControlCenter` in `lsof`). To use 5000 instead, turn AirPlay Receiver off in *System Settings → General → AirDrop & Handoff*, then set `PORT=5000` in `backend/.env` **and** `VITE_API_URL=http://localhost:5000/api` in `frontend/.env`. The two must always match.

### `npm error code ENOENT ... Could not read package.json`

You are in the wrong folder. Check where you are:

```bash
pwd
```

If it ends in `/Job Portal` with no `backend` or `frontend` after it, that is the problem — the root has no `package.json`. Move into a subfolder first:

```bash
cd backend && npm run dev
```

New terminals in VS Code always open at the project root, so you need to `cd` every time you open one.

### `Port 5173 is in use, trying another one...`

Vite quietly moved to 5174, but the backend's CORS only allows 5173, so every API call will be blocked. Stop whatever holds 5173 and restart:

```bash
kill $(lsof -tiTCP:5173 -sTCP:LISTEN)
```

### MongoDB will not connect

Check the service state:

```bash
brew services list
```

Restart it:

```bash
brew services restart mongodb-community
```

Inspect your data directly:

```bash
mongosh "mongodb://127.0.0.1:27017/job-portal" --eval "db.users.countDocuments()"
```

### Starting over with an empty database

```bash
mongosh "mongodb://127.0.0.1:27017/job-portal" --eval "db.dropDatabase()"
```

---

## Environment Variables

### `backend/.env`

Copy `backend/.env.example` to `backend/.env` and fill it in:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port the API listens on | `5001` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/job-portal` |
| `JWT_SECRET` | Long random string used to sign tokens | `a-long-random-string` |
| `JWT_EXPIRES_IN` | How long a login lasts | `7d` |
| `CLIENT_URL` | Frontend origin allowed by CORS | `http://localhost:5173` |

```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/job-portal
JWT_SECRET=change_this_to_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### `frontend/.env`

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5001/api` |

```env
VITE_API_URL=http://localhost:5001/api
```

> **Why port 5001 and not 5000?** On macOS, port 5000 is taken by the AirPlay Receiver service, which causes `EADDRINUSE` when the server starts. 5001 avoids the clash. If you prefer 5000, either turn off AirPlay Receiver in *System Settings → General → AirDrop & Handoff*, or set `PORT=5000` in `backend/.env` **and** `VITE_API_URL=http://localhost:5000/api` in `frontend/.env` — the two must always match.

> **Note:** Vite only exposes variables prefixed with `VITE_` to browser code. Restart the dev server after changing `.env`.

---

## Run Commands

Make sure MongoDB is running, then open **two terminals**. Each must be inside its own subfolder — the project root has no `package.json`.

**Terminal 1 — backend:**

```bash
cd backend && npm run dev
```

Runs on `http://localhost:5001`. You should see `✅ MongoDB connected` and `🚀 Server running`.

**Terminal 2 — frontend:**

```bash
cd frontend && npm run dev
```

Runs on `http://localhost:5173`.

Starting MongoDB first, if it is not already running:

| OS | Command |
| --- | --- |
| macOS (Homebrew) | `brew services start mongodb-community` |
| Windows | `net start MongoDB` |
| Linux (systemd) | `sudo systemctl start mongod` |

### All scripts

| Location | Command | What it does |
| --- | --- | --- |
| `backend` | `npm run dev` | Start the API with nodemon (auto-restart on save) |
| `backend` | `npm start` | Start the API with plain node (for production) |
| `frontend` | `npm run dev` | Start the Vite dev server with hot reload |
| `frontend` | `npm run build` | Build the production bundle into `dist/` |
| `frontend` | `npm run preview` | Preview the production build locally |

---

## API List

Base URL: `http://localhost:5001/api`

Protected routes need the header: `Authorization: Bearer <token>`

### Auth — `/api/auth`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Create an account, returns user + token |
| `POST` | `/login` | Public | Log in, returns user + token |
| `GET` | `/me` | Private | Get the currently logged-in user |
| `PUT` | `/profile` | Private | Update name, phone, bio, skills |

### Jobs — `/api/jobs`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Browse/search jobs (see query params below) |
| `GET` | `/:id` | Public | Get one job by id |
| `GET` | `/my/jobs` | Recruiter | Jobs I posted, each with an applicant count |
| `POST` | `/` | Recruiter | Create a job |
| `PUT` | `/:id` | Recruiter (owner) | Update my job |
| `DELETE` | `/:id` | Recruiter (owner) | Delete my job + its applications |

**Query parameters for `GET /api/jobs`:**

| Param | Example | Description |
| --- | --- | --- |
| `keyword` | `react` | Case-insensitive match on title, company or description |
| `location` | `remote` | Case-insensitive partial match |
| `jobType` | `Full-time` | Exact match |
| `minSalary` | `500000` | Salary greater than or equal to this |
| `sort` | `salary` | `newest` (default), `salary` (high→low), `salaryAsc` (low→high) |
| `page` | `2` | Page number, default `1` |
| `limit` | `10` | Results per page, default `10`, max `50` |

Example: `GET /api/jobs?keyword=react&location=remote&minSalary=500000&sort=salary&page=1&limit=9`

### Applications — `/api/applications`

All routes require login.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/:jobId` | Student | Apply to a job (duplicates rejected) |
| `GET` | `/my` | Student | All my applications with job details |
| `GET` | `/check/:jobId` | Student | `{ applied: true/false, status }` |
| `GET` | `/job/:jobId` | Recruiter (owner) | All applicants for one of my jobs |
| `PUT` | `/:id/status` | Recruiter (owner) | Set status: `pending`/`reviewed`/`accepted`/`rejected` |

### Response format

Every response uses the same shape:

```jsonc
// Success
{ "success": true, "job": { /* ... */ } }

// Error
{ "success": false, "message": "You have already applied to this job" }
```

### Status codes

| Code | Meaning |
| --- | --- |
| `200` | OK |
| `201` | Created |
| `400` | Bad request / validation failed / duplicate |
| `401` | Not logged in, or token invalid/expired |
| `403` | Logged in, but wrong role or not the owner |
| `404` | Not found |
| `500` | Server error |

---

## Frontend Routes

| Path | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/jobs` | Browse Jobs | Public |
| `/jobs/:id` | Job Details | Public (Apply needs a student login) |
| `/profile` | Profile | Any logged-in user |
| `/applied` | Applied Jobs | Student only |
| `/recruiter/jobs` | My Jobs dashboard | Recruiter only |
| `/recruiter/post-job` | Post Job | Recruiter only |
| `/recruiter/edit-job/:id` | Edit Job | Recruiter only |
| `/recruiter/jobs/:jobId/applicants` | Applicants | Recruiter only |
| `/unauthorized` | Access denied | Public |
| `*` | 404 | Public |

---

## Security Notes

- Passwords are hashed with bcrypt (salt rounds: 10) before they ever reach the database.
- The `password` field has `select: false`, so it is excluded from queries by default.
- Login returns the same message for "unknown email" and "wrong password", so attackers cannot enumerate registered emails.
- Role checks run on the server (`authorize()` middleware), not just in the UI. A student cannot create a job by calling the API directly.
- Ownership is verified on every update/delete — recruiter A cannot touch recruiter B's jobs or applicants.
- User-supplied search text is escaped before being used in a regex, so input like `c++` cannot break or exploit the query.
- `email` and `role` cannot be changed through the profile endpoint.

---

## Future Improvements

- [ ] Resume/CV upload (Multer + Cloudinary or S3)
- [ ] Email notifications when an application status changes (Nodemailer)
- [ ] Forgot password / reset password flow
- [ ] Refresh tokens and httpOnly cookie storage instead of `localStorage`
- [ ] Save/bookmark jobs for later
- [ ] Company profiles with logos
- [ ] Rich text editor for job descriptions
- [ ] Recruiter analytics dashboard (views, applications over time)
- [ ] Admin role for moderating jobs and users
- [ ] Rate limiting (`express-rate-limit`) and security headers (`helmet`)
- [ ] Automated tests (Jest + Supertest for the API, Vitest + Testing Library for the UI)
- [ ] Docker Compose setup for one-command startup
- [ ] Deployment: backend on Render/Railway, frontend on Vercel/Netlify

---

## License

MIT — free to use, learn from and build on.
