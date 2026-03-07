# Parking Webapp — Component Diagram

High-level component structure of the full-stack application (React frontend, Express backend, MongoDB).

```mermaid
flowchart TB
  subgraph Frontend["Frontend (React)"]
    direction TB
    App["App.js"]
    AuthContext["AuthContext.js\n(AuthProvider, useAuth)"]
    Home["Home.js"]
    Login["Login.js"]
    Register["Register.js"]
    Dashboard["Dashboard.js"]

    App --> AuthContext
    App --> Home
    App --> Login
    App --> Register
    App --> Dashboard
    AuthContext -.->|"consumes"| Login
    AuthContext -.->|"consumes"| Register
    AuthContext -.->|"consumes"| Home
    AuthContext -.->|"consumes"| Dashboard
  end

  subgraph Backend["Backend (Node.js / Express)"]
    direction TB
    Server["index.js\n(Express Server)"]
    Config["config.js"]
    IsAuth["middleware/is-auth.js"]
    UserModel["models/User.js"]
    ParkingSpaceModel["models/ParkingSpace.js"]
    ReservationModel["models/Reservation.js"]

    Server --> Config
    Server --> IsAuth
    Server --> UserModel
    Server --> ParkingSpaceModel
    Server --> ReservationModel
  end

  subgraph External["External"]
    MongoDB[(MongoDB)]
  end

  Frontend -->|"HTTP / REST\n(axios)"| Backend
  Backend -->|"Mongoose"| MongoDB
```

## Component summary

| Layer    | Component        | Responsibility |
|----------|------------------|----------------|
| Frontend | App              | Root layout, routing, wraps app in AuthProvider and BrowserRouter. |
| Frontend | AuthContext      | Global auth state (token, user, rewardPoints), login/logout, fetchProfile, updateRewardPoints. |
| Frontend | Home             | Landing page, nav, auth-aware CTAs, link to Dashboard. |
| Frontend | Login            | Login form, calls `/api/login`, uses AuthContext.login. |
| Frontend | Register         | Registration form, calls `/api/register`. |
| Frontend | Dashboard        | Parking spaces list, time pickers, estimated fare, reserve & report actions, reward points display. |
| Backend  | index.js         | Express app, CORS, body-parser, all API routes. |
| Backend  | config.js        | JWT secret (e.g. from env). |
| Backend  | is-auth          | JWT verification middleware for protected routes. |
| Backend  | User             | User schema (name, email, password, rewardPoints). |
| Backend  | ParkingSpace     | Parking space schema (zone, isAvailable, etc.). |
| Backend  | Reservation      | Reservation schema (user, parkingSpace, startTime, endTime, totalFare, status). |
| External | MongoDB          | Persistence for users, parking spaces, reservations. |
