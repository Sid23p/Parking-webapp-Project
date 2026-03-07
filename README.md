# Parking Space Web Application

![React](https://img.shields.io/badge/React-18%2B-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

---

## Executive Summary

This project is a cloud-native MERN-stack (MongoDB, Express.js, React, Node.js) Parking Space Web Application implementing secure authentication, time-bounded parking reservations, and REST-based integration between a React SPA and an Express API. Reservation state was refactored from being embedded in the parking space documents into a dedicated `Reservation` collection, enabling proper 1-to-many relationships between users, spaces, and bookings, and enforcing deterministic overlap prevention at the persistence layer.

The system includes a community-driven rewards engine: authenticated users can report empty or misreported spaces, and the backend increments a `rewardPoints` counter on their user profile. The full stack (frontend, backend) is containerized and orchestrated with Docker Compose, exposing the client on port `3001` and the API on port `5001`, with configuration driven by `.env` files.

---

## Architecture Overview

- **Client (Tier 1 – Frontend):**
  - React single-page application (SPA) on port **3001**.
  - Client-side routing, AuthContext for JWT storage and profile/reward state, Axios for HTTP calls.
  - API base URL configured via `REACT_APP_API_URL`.

- **Server (Tier 2 – Backend):**
  - Express.js API on port **5001**.
  - Stateless JWT authentication (Bearer token in `Authorization` header).
  - `is-auth` middleware for protected routes.
  - Passwords stored as Bcrypt hashes.
  - CORS configured for `http://localhost:3001`.

- **Database (Tier 3 – Data Layer):**
  - MongoDB accessed via Mongoose.
  - `User` collection: `name`, `email`, `password`, `rewardPoints`, timestamps.
  - `ParkingSpace` collection: `zone`, `isAvailable`, legacy `reservedBy`/`reservationTime`.
  - `Reservation` collection: `user`, `parkingSpace`, `startTime`, `endTime`, `totalFare`, `status`, timestamps.
  - Reservation model fully decoupled from `ParkingSpace` and used for time-interval and pricing logic.

---

## Key Features (User Stories)

- **Authenticated booking:** Users can register, log in, and create authenticated parking reservations with a signed JWT.
- **Parking inventory browsing:** Users can browse all parking spaces and view availability status in the dashboard.
- **Real-time estimated fare calculation:** Users select `startTime` and `endTime` for a booking and see the estimated fare computed on the client using the same hourly pricing model as the backend.
- **Overlap prevention algorithm:** The backend rejects reservation requests whose time range overlaps any existing active reservation for the same parking space.
- **Community reporting and rewards:** Users can report empty spaces; the backend increments `rewardPoints` on the reporting user and the updated balance is displayed in the dashboard.
- **Repeatable seeding:** A seed endpoint resets and populates parking spaces to a known baseline for demonstrations and testing.

---

## Zero-Friction Deployment (Docker)

1. **Clone the repository and position into root:**
   
