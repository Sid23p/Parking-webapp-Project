# Parking Webapp — Sequence Diagrams

Mermaid sequence diagrams for execution flow and data handling between User, Frontend, Backend, and MongoDB.

---

## Overview: Main User Journey (Login → View Spaces → Reserve)

Single sequence showing an authenticated user opening the dashboard, loading spaces, and making a reservation.

```mermaid
sequenceDiagram
  actor User
  participant Frontend as React Frontend
  participant API as Express API
  participant DB as MongoDB

  User->>Frontend: Login (email, password)
  Frontend->>API: POST /api/login
  API->>DB: findOne User
  DB-->>API: user
  API-->>Frontend: 200 + JWT token
  Frontend->>Frontend: Store token, fetch profile (rewardPoints)

  User->>Frontend: Open Dashboard
  Frontend->>API: GET /api/parking/spaces
  API->>DB: ParkingSpace.find()
  DB-->>API: spaces[]
  API-->>Frontend: 200 + spaces
  Frontend-->>User: Show space cards + time pickers

  User->>Frontend: Pick start/end time, click Reserve
  Frontend->>Frontend: Show estimatedFare
  Frontend->>API: POST /api/parking/reserve/:id { startTime, endTime } + Auth
  API->>API: isAuth, overlap check
  API->>DB: Reservation.create(...)
  DB-->>API: reservation
  API-->>Frontend: 200 + reservation
  Frontend->>Frontend: Refresh spaces
  Frontend-->>User: Reservation confirmed
```

---

## 1. Registration Flow

User submits the registration form; backend validates, hashes password, and persists the user.

```mermaid
sequenceDiagram
  actor User
  participant Register as Register.js
  participant API as Express API
  participant UserModel as User Model
  participant MongoDB as MongoDB

  User->>Register: Submit form (name, email, password)
  Register->>Register: Validate inputs, setLoading(true)
  Register->>API: POST /api/register { name, email, password }
  API->>UserModel: findOne({ email })
  UserModel->>MongoDB: Query users
  MongoDB-->>UserModel: Result
  alt Email already exists
    UserModel-->>API: existingUser
    API-->>Register: 400 { message: "User already exists" }
    Register-->>User: Show error
  else New user
    API->>API: bcrypt.hash(password), genSalt(10)
    API->>UserModel: new User({ name, email, hashedPassword })
    UserModel->>MongoDB: save()
    MongoDB-->>UserModel: Saved document
    UserModel-->>API: user
    API-->>Register: 201 { success, user: { id, name, email } }
    Register->>Register: navigate('/login')
    Register-->>User: Redirect to Login
  end
```

---

## 2. Login and Profile Load (Auth + Global State)

User logs in; backend issues JWT; frontend stores token and fetches profile (including rewardPoints).

```mermaid
sequenceDiagram
  actor User
  participant Login as Login.js
  participant AuthContext as AuthContext
  participant API as Express API
  participant isAuth as is-auth middleware
  participant UserModel as User Model
  participant MongoDB as MongoDB

  User->>Login: Submit email & password
  Login->>API: POST /api/login { email, password }
  API->>UserModel: findOne({ email })
  UserModel->>MongoDB: Query users
  MongoDB-->>UserModel: user doc
  UserModel-->>API: user
  alt User not found / invalid password
    API-->>Login: 404 or 400 { message }
    Login-->>User: Show error
  else Valid credentials
    API->>API: jwt.sign({ id, name, email }, secret)
    API-->>Login: 200 { success, token: "Bearer ..." }
    Login->>AuthContext: login(token)
    AuthContext->>AuthContext: setToken, localStorage.setItem, axios.defaults.headers
    AuthContext->>API: GET /api/profile [Authorization: token]
    API->>isAuth: Verify JWT, set req.user
    isAuth-->>API: next()
    API-->>AuthContext: 200 { success, user: { id, name, email, rewardPoints } }
    AuthContext->>AuthContext: setUser(user)
    Login->>Login: navigate('/')
    Login-->>User: Redirect to Home, nav shows auth state
  end
```

---

## 3. View Parking Spaces and Reserve (Time-Bound Booking)

User opens Dashboard, sees spaces; selects start/end times (estimated fare computed in frontend); submits reservation; backend checks overlap and creates Reservation.

```mermaid
sequenceDiagram
  actor User
  participant Dashboard as Dashboard.js
  participant API as Express API
  participant isAuth as is-auth
  participant ParkingSpace as ParkingSpace Model
  participant Reservation as Reservation Model
  participant MongoDB as MongoDB

  User->>Dashboard: Open /dashboard
  Dashboard->>Dashboard: useEffect → fetchSpaces()
  Dashboard->>API: GET /api/parking/spaces
  API->>ParkingSpace: find().sort({ zone: 1 })
  ParkingSpace->>MongoDB: Query parking_spaces
  MongoDB-->>ParkingSpace: spaces
  ParkingSpace-->>API: spaces
  API-->>Dashboard: 200 { success, spaces }
  Dashboard->>Dashboard: setSpaces(spaces)
  Dashboard-->>User: Render space cards

  User->>Dashboard: Select startTime, endTime
  Dashboard->>Dashboard: useEffect: compute estimatedFare (same formula as backend)
  Dashboard-->>User: Show "Estimated Fare: X (units)"

  User->>Dashboard: Click Reserve on a space
  Dashboard->>Dashboard: Validate startTime, endTime present
  Dashboard->>API: POST /api/parking/reserve/:id { startTime, endTime } [Authorization]
  API->>isAuth: Verify JWT → req.user
  isAuth-->>API: next()
  API->>API: Parse & validate start/end dates
  API->>ParkingSpace: findById(spaceId)
  ParkingSpace->>MongoDB: Query
  MongoDB-->>ParkingSpace: space
  ParkingSpace-->>API: space
  API->>Reservation: findOne({ parkingSpace, status:'active', overlap query })
  Reservation->>MongoDB: Query reservations
  MongoDB-->>Reservation: result
  Reservation-->>API: overlapping or null
  alt Overlap found
    API-->>Dashboard: 400 { message: "overlaps existing reservation" }
    Dashboard-->>User: Show error
  else No overlap
    API->>API: totalFare = BASE_RATE * ceil(hours)
    API->>Reservation: create({ user, parkingSpace, startTime, endTime, totalFare, status:'active' })
    Reservation->>MongoDB: insertOne
    MongoDB-->>Reservation: doc
    Reservation-->>API: reservation
    API-->>Dashboard: 200 { success, reservation }
    Dashboard->>Dashboard: fetchSpaces() (refresh list)
    Dashboard-->>User: Updated spaces, success
  end
```

---

## 4. Report Empty Space and Reward Points Update

User clicks "Report Empty Space"; backend increments user's rewardPoints; frontend updates global auth state with new balance.

```mermaid
sequenceDiagram
  actor User
  participant Dashboard as Dashboard.js
  participant AuthContext as AuthContext
  participant API as Express API
  participant isAuth as is-auth
  participant UserModel as User Model
  participant MongoDB as MongoDB

  User->>Dashboard: Click "Report Empty Space" on a space
  Dashboard->>Dashboard: setReportingId(spaceId), setError('')
  Dashboard->>API: POST /api/parking/report/:id [Authorization: token]
  API->>isAuth: Verify JWT → req.user
  isAuth-->>API: next()
  API->>API: Validate space exists (findById)
  API->>UserModel: findByIdAndUpdate(userId, { $inc: { rewardPoints: 10 } }, { new: true })
  UserModel->>MongoDB: Update user document
  MongoDB-->>UserModel: updated user
  UserModel-->>API: user (rewardPoints updated)
  API-->>Dashboard: 200 { success, rewardPoints: newBalance }
  Dashboard->>AuthContext: updateRewardPoints(rewardPoints)
  AuthContext->>AuthContext: setUser({ ...user, rewardPoints })
  Dashboard-->>User: Nav/header shows updated "Reward Points: X"
```

---

## Summary

| Flow        | Trigger              | Key data handled                                                                 |
|------------|----------------------|-----------------------------------------------------------------------------------|
| Registration | Submit register form | `name, email, password` → hashed password → User doc in MongoDB                  |
| Login       | Submit login form    | `email, password` → JWT; token + profile (`user.rewardPoints`) in context/localStorage |
| View spaces | Open Dashboard       | GET spaces → `spaces[]` in component state                                        |
| Reserve     | Click Reserve        | `startTime, endTime` (ISO) → overlap check → `Reservation` doc, `totalFare`      |
| Report      | Click Report         | `spaceId` → `$inc rewardPoints` → new balance returned → AuthContext updated     |
