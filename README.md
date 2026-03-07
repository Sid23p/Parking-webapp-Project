# Parking Space Web Application

![React](https://img.shields.io/badge/React-18%2B-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

---

## Executive Summary

This project is a cloud-native, MERN-stack (MongoDB, Express.js, React, Node.js) Parking Space Web Application delivered as the Phase 3 Master's Software Engineering deliverable. The system provides user registration and authentication, time-bounded parking space reservations with dynamic fare calculation, and a community-driven rewards engine whereby users earn points for reporting empty or misreported spaces. The backend underwent a relational refactoring: reservation data was decoupled from the `ParkingSpace` entity into a dedicated `Reservation` collection with strict overlap-prevention logic, enabling concurrent booking safety and auditability while keeping `ParkingSpace` as a static spatial asset.

The client tier is a single-page React application using context-based global auth state and Axios for REST consumption. The server tier is a stateless Express API secured by JWT (Bearer token) and Bcrypt password hashing; it persists users, parking spaces, and reservations in MongoDB. The application is fully containerized via Docker and Docker Compose so evaluators can run the full stack with a single command after supplying environment configuration.

---

## Architecture Overview

- **Client (Tier 1):** React SPA served on port **3001**. Uses React Router, Axios, and an AuthContext for token storage, profile fetch, and reward-point display. All API calls use a configurable base URL from environment.
- **Server (Tier 2):** Express.js API on port **5001**. Stateless JWT authentication (Bearer token in `Authorization` header); protected routes use `is-auth` middleware. Passwords hashed with Bcrypt (salt rounds 10). CORS allows origin `http://localhost:3001`. No server-side sessions.
- **Database (Tier 3):** MongoDB (Atlas or local). Three collections: **User** (name, email, hashed password, rewardPoints), **ParkingSpace** (zone, isAvailable, legacy reservedBy/reservationTime), **Reservation** (user, parkingSpace, startTime, endTime, totalFare, status). Reservation documents enforce time-block non-overlap per space.

---

## Key Features (User Stories)

- **User registration and login** — Create account (name, email, password); sign in to receive JWT; profile and reward balance available to authenticated UI.
- **List parking spaces** — Public `GET /api/parking/spaces` returns all spaces; Dashboard renders cards with zone and availability.
- **Time-bounded reservation with real-time estimated fare** — User selects start and end times via datetime inputs; frontend computes estimated fare (same formula as backend) before submit; `POST /api/parking/reserve/:id` with `{ startTime, endTime }` creates a `Reservation` and returns totalFare.
- **Overlap-prevention algorithm** — Backend queries active reservations for the target space and rejects requests whose interval `[startTime, endTime)` intersects any existing active reservation (concurrency-safe, no double-booking).
- **Report empty space and rewards** — Authenticated user can call `POST /api/parking/report/:id`; backend increments the user’s `rewardPoints`; frontend updates global state and displays updated balance in Dashboard header.
- **Seed endpoint** — `GET /api/seed` (dev/demo) wipes and recreates 10 parking spaces for repeatable evaluation.

---

## Zero-Friction Deployment (Docker)

The repository is intended to run via Docker Compose from the **repository root** (the directory that contains `docker-compose.yml`). The Compose file defines two services: `server` (backend) and `client` (frontend). Both require `.env` files before the first run.

### Prerequisites

- **Docker** and **Docker Compose** (v2+) installed.
- A **MongoDB** connection string (e.g. MongoDB Atlas). The backend will not start without a valid `MONGO_URI`.

### Step-by-Step Instructions

1. **Clone the repository** and change into its root:
   ```bash
   git clone <repository-url>
   cd <repository-root>
   ```
   Ensure you are in the directory that contains `docker-compose.yml` (and the `Coding/` folder).

2. **Create backend environment file**  
   Create the file `Coding/backend/.env` with the following variables (replace placeholders with your values):
   ```env
   MONGO_URI=mongodb+srv://<user>:<password>@<cluster-host>/<db>?retryWrites=true&w=majority
   PORT=5001
   JWT_SECRET=<strong-random-secret>
   ```
   The backend listens on **5001**; `MONGO_URI` is mandatory.

3. **Create frontend environment file**  
   Create the file `Coding/frontend/.env` with:
   ```env
   PORT=3001
   REACT_APP_API_URL=http://localhost:5001
   ```
   The frontend runs on **3001** and must call the backend at the URL the browser uses (here `http://localhost:5001`).

4. **Build and start the stack**
   ```bash
   docker compose up --build
   ```
   First run will build both images and may take several minutes. Containers will bind to **5001** (backend) and **3001** (frontend) on the host.

5. **Verify**
   - Backend: open `http://localhost:5001/` in a browser; expected response: `Parking App Backend is Running!`
   - Frontend: open `http://localhost:3001/`; expected: application home with navigation and auth flows.

6. **Optional — seed parking spaces**  
   If the database has no spaces, call once: `GET http://localhost:5001/api/seed` (browser or curl). Response: `Database reset! Created 10 spaces.`

To stop: `docker compose down`.

---

## Environment Configuration

| Location | Variable | Required | Description |
|----------|----------|----------|-------------|
| `Coding/backend/.env` | `MONGO_URI` | Yes | Full MongoDB connection string. Backend exits if missing. |
| `Coding/backend/.env` | `PORT` | No (default 5001) | Port the Express server listens on. Must match Docker port mapping. |
| `Coding/backend/.env` | `JWT_SECRET` | No (dev fallback in code) | Secret used to sign/verify JWTs. Must be set in production. |
| `Coding/frontend/.env` | `PORT` | No (default 3001) | Port the React dev server uses. Must match Docker port mapping. |
| `Coding/frontend/.env` | `REACT_APP_API_URL` | Yes | Base URL for API requests from the browser (e.g. `http://localhost:5001`). |

**Security:** `.env` files must not be committed to version control. The project’s `.gitignore` (under `Coding/`) MUST include `backend/.env` and `frontend/.env` (and ideally `.env`). Evaluators must ensure these files are listed in `.gitignore` before pushing; otherwise credentials and secrets will be exposed.

---

## Core API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|--------------|---------------|
| GET | `/` | Health check; returns plain-text confirmation. | No |
| POST | `/api/register` | Register user. Body: `{ name, email, password }`. | No |
| POST | `/api/login` | Login. Body: `{ email, password }`. Returns `{ success, token }`. | No |
| GET | `/api/profile` | Current user from JWT payload. Header: `Authorization: Bearer <token>`. | Yes |
| GET | `/api/parking/spaces` | List all parking spaces. | No |
| POST | `/api/parking/reserve/:id` | Create reservation. Body: `{ startTime, endTime }` (ISO 8601). Header: `Authorization`. | Yes |
| GET | `/api/seed` | Delete all parking spaces and insert 10 demo spaces. | No |
| POST | `/api/parking/report/:id` | Report empty space; increments requesting user’s rewardPoints. Header: `Authorization`. | Yes |

---

## Testing & QA

**Time-block overlap prevention (concurrency safety):**

1. Ensure backend is running and at least one parking space exists (call `GET http://localhost:5001/api/seed` if needed).
2. Obtain a valid JWT by logging in: `POST /api/login` with `{ email, password }`; copy the `token` value from the response.
3. Create a first reservation:  
   `POST /api/parking/reserve/<spaceId>` with header `Authorization: Bearer <token>` and body e.g.  
   `{ "startTime": "2025-06-01T10:00:00.000Z", "endTime": "2025-06-01T12:00:00.000Z" }`.  
   Expect **200** and a `reservation` object.
4. Attempt a second reservation for the **same** `spaceId` with an overlapping window, e.g.  
   `{ "startTime": "2025-06-01T11:00:00.000Z", "endTime": "2025-06-01T13:00:00.000Z" }`.  
   Expect **400** and message: `Requested time range overlaps an existing active reservation for this space.`
5. Optionally, use a **non-overlapping** window (e.g. start after the first reservation’s endTime) and confirm **200** and a new reservation.

This sequence demonstrates that the backend rejects overlapping time blocks for the same parking space and allows non-overlapping bookings.
