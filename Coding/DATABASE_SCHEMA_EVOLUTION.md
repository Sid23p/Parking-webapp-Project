# Database Schema Evolution and Relational Refactoring

Mermaid diagrams showing how the parking webapp database evolved from an embedded-reservation model to a normalized, reservation-centric relational design.

---

## 1. Schema Evolution: Before → After

High-level view of the refactor: from **reservation data embedded on ParkingSpace** to a **dedicated Reservation collection** with time-bound booking and a **User.rewardPoints** extension.

```mermaid
flowchart LR
  subgraph BEFORE["Before (Phase C — Embedded)"]
    direction TB
    U1[("User\nname, email, password")]
    PS1[("ParkingSpace\nzone, isAvailable\nreservedBy, reservationTime")]
    U1 -.->|"1:1 implied"| PS1
    note1["Single reservation per space\nNo time range or fare\nNo history or overlap support"]
  end

  BEFORE -->|"Refactor"| AFTER

  subgraph AFTER["After (Normalized — Relational)"]
    direction TB
    U2[("User\nname, email, password\nrewardPoints")]
    PS2[("ParkingSpace\nzone, isAvailable\nlegacy fields optional")]
    RES[("Reservation\nuser, parkingSpace\nstartTime, endTime\ntotalFare, status")]
    U2 -->|"1 : N"| RES
    PS2 -->|"1 : N"| RES
    note2["Many reservations per user & space\nTime-block overlap prevention\nAudit trail & pricing"]
  end
```

---

## 2. Relational Model (Current State)

Entity-relationship view of the refactored schema: **User** and **ParkingSpace** are independent entities; **Reservation** is the join entity with time and fare.

```mermaid
erDiagram
  User ||--o{ Reservation : "makes"
  ParkingSpace ||--o{ Reservation : "has"

  User {
    ObjectId _id PK
    string name
    string email
    string password
    number rewardPoints "default 0"
    date createdAt
    date updatedAt
  }

  ParkingSpace {
    ObjectId _id PK
    string zone UK "e.g. A1, B2"
    boolean isAvailable "default true"
    ObjectId reservedBy FK "legacy, nullable"
    date reservationTime "legacy, nullable"
  }

  Reservation {
    ObjectId _id PK
    ObjectId user FK "ref User"
    ObjectId parkingSpace FK "ref ParkingSpace"
    date startTime "ISO 8601"
    date endTime "ISO 8601"
    number totalFare "min 0"
    string status "active | completed | cancelled"
    date createdAt
    date updatedAt
  }
```

---

## 3. Evolution Steps (Refactoring Sequence)

Step-by-step flow of what changed and in what order.

```mermaid
flowchart TB
  S1["1. Initial: ParkingSpace holds reservedBy, reservationTime"]
  S2["2. Add Reservation collection: user, parkingSpace, startTime, endTime, totalFare, status"]
  S3["3. Reserve API writes to Reservation only; overlap check on Reservation"]
  S4["4. User schema: add rewardPoints for rewards engine"]
  S5["5. ParkingSpace.reservedBy / reservationTime become legacy (optional)"]

  S1 --> S2 --> S3 --> S4 --> S5

  style S2 fill:#e1f5e1
  style S4 fill:#e1f5e1
```

---

## 4. Data Flow: Reservation Lifecycle

How a single reservation relates to User and ParkingSpace and how overlap is enforced.

```mermaid
flowchart TB
  subgraph Collections
    User[("User")]
    ParkingSpace[("ParkingSpace")]
    Reservation[("Reservation")]
  end

  A[Client: POST /reserve with startTime, endTime]
  A --> B[Backend: find ParkingSpace by id]
  B --> ParkingSpace
  C[Backend: findOne Reservation where parkingSpace, status=active, time overlap]
  ParkingSpace --> C
  Reservation --> C
  C --> D{Overlap?}
  D -->|Yes| E[400: overlaps existing]
  D -->|No| F[Reservation.create user, parkingSpace, startTime, endTime, totalFare]
  F --> User
  F --> ParkingSpace
  F --> Reservation
  F --> G[201: reservation created]
```

---

## Summary

| Aspect | Before | After |
|--------|--------|--------|
| **Reservation storage** | Embedded on ParkingSpace (reservedBy, reservationTime) | Dedicated Reservation collection |
| **Cardinality** | One “current” reservation per space (implicit) | One-to-many: User ↔ Reservation ↔ ParkingSpace |
| **Time model** | Single timestamp | startTime + endTime (ISO 8601) |
| **Pricing** | None | totalFare on Reservation, computed from duration |
| **Overlap** | Inferred from isAvailable | Explicit query on Reservation (active, time range) |
| **User extension** | Auth only | rewardPoints for report/rewards |
| **Audit / history** | Overwritten on next reserve | Multiple Reservation docs per space/user |
