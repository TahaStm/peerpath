<div align="center">

# 🎓 PeerPath

**Campus Peer-Mentoring Platform**

Teach what you know. Learn what you need. Pay with time, not money.

![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-Realtime-010101?logo=socketdotio&logoColor=white)
![Tests](https://img.shields.io/badge/tests-80%2B-brightgreen?logo=jest&logoColor=white)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [How It Works](#-how-it-works)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Testing](#-testing)
- [Lighthouse Audit Report](#-lighthouse-audit-report)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## 🌟 Overview

**PeerPath** is a full-stack educational platform where university students exchange skills using **Time Credits**. A student who is strong in one course can mentor others, earn credits, and spend them on sessions in subjects where they need help.

The platform covers the whole mentoring cycle: verified university sign-up, mentor discovery, scheduling, real-time chat, ratings, and moderation tools for administrators.

## 🔄 How It Works

1. **Register** with a university (`.edu`) email address and verify it.
2. **Find a mentor** by course, skill, or rating.
3. **Book a session** from the mentor's available time slots.
4. **Chat** with your mentor in real time and share files.
5. **Exchange Time Credits** through a safe, atomic transaction.
6. **Rate the session** to help other students choose.

## ✨ Features

### 🔐 University Authentication
- `.edu` email validation
- Email verification
- JWT-based login
- Protected routes

### 🔍 Mentor Discovery
- Search and filter mentors by course, skill, or rating
- Skill proficiency charts

### 📅 Scheduling & Time Credits
- Availability slot management
- Credit transfers inside atomic MongoDB transactions, so a transfer either completes fully or not at all
- Session ratings

### 💬 Real-Time Chat & Safety Filter
- Instant messaging powered by Socket.io
- File uploads
- Automatic detection of payment/money solicitation and profanity

### 🛡️ Admin Dashboard
- Real-time platform statistics
- Student approval queue
- **Danger Chats** monitoring for flagged conversations

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React (Vite), Tailwind CSS, React Router, Lucide Icons, Axios |
| **Backend** | Node.js, Express |
| **Database** | MongoDB with Mongoose |
| **Authentication** | JSON Web Tokens (JWT) |
| **Real-Time** | Socket.io |
| **Testing** | Jest, Supertest |

## 🏗 Architecture

```mermaid
flowchart LR
    U([Student / Admin]) --> C[React Client<br/>Vite + Tailwind]
    C -- REST API / Axios --> S[Express Server]
    C <-- WebSocket --> IO[Socket.io]
    IO --- S
    S -- Mongoose --> DB[(MongoDB)]
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (a current LTS version) and npm
- [MongoDB](https://www.mongodb.com/) running as a **replica set**, or a MongoDB Atlas cluster (required for transactions)
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-folder>
```

### 2. Set Up the Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env   # Fill in MONGO_URI and JWT_SECRET
node seed.js           # Optional: populate demo users, slots & danger chat
npm run dev
```

> ⚠️ Run the seed script only against a development database.

### 3. Set Up the Frontend (`client/`)

Open a second terminal in the project root:

```bash
cd client
npm install
npm run dev
```

The Vite development server is usually available at `http://localhost:5173`. Check the terminal output for the exact address.

## 🔑 Environment Variables

Create `server/.env` from `server/.env.example`:

| Variable | Required | Description |
|---|:---:|---|
| `MONGO_URI` | ✅ | MongoDB connection string |
| `JWT_SECRET` | ✅ | Secret key used to sign JWTs |

Example:

```env
MONGO_URI=mongodb://127.0.0.1:27017/peerpath?replicaSet=rs0
JWT_SECRET=replace_with_a_long_random_string
```

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

See `.env.example` for any additional settings. **Never commit your `.env` file.**

## 🧪 Testing

The project includes **80+ unit and integration tests** written with Jest and Supertest.

```bash
cd server
npm test
```

| Test Suite | Type | Key Scenarios Covered | Status |
|---|---|---|---|
| `emailValidator.test.js` | Unit | Valid `.edu` emails vs non-university domains | Pass |
| `time.test.js` | Unit | Slot time parsing, duration calculation, midnight bounds | Pass |
| `safetyFilter.test.js` | Unit | Blocking money/payment keywords and profanity | Pass |
| `auth.test.js` | Integration | `.edu` registration, unverified login block (403), verification, JWT login, profile update | Pass |
| `availability.test.js` | Integration | Creating/listing future slots, overlap detection (409), invalid inputs | Pass |
| `bookings.test.js` | Integration | Locking slots, credit reservation, two bookings at the same moment, rollback | Pass |
| `wallet.test.js` | Integration | Schedule, accept/reject, expired requests, atomic credit transfer with rollback, 1–5 rating | Pass |
| `chat.test.js` | Integration | Conversations, message history, file upload limits, flagged messages | Pass |
| `mentors_admin.test.js` | Integration | Mentor search (with regex escape), admin stats, user approval, Danger Chats | Pass |
| `searchSpeed.test.js` | Integration | Mentor search between 2000 students in under 1 second | Pass |
| `deleteAccount.test.js` | Integration | Deleting an account with its messages, files, free times and open bookings | Pass |

## ⚡ Lighthouse Audit Report

| Category | Score |
|---|---|
| **Performance** | `95 / 100` |
| **Accessibility** | `100 / 100` |
| **Best Practices** | `96 / 100` |
| **SEO** | `92 / 100` |

Measured with Lighthouse 13 on the home page of the production build:

```bash
cd client
npm run build
npm run preview -- --port 5173
```

The main pages were also scanned with axe-core for WCAG 2.1 A and AA, with no violations found.

---

## 🩺 Troubleshooting

<details>
<summary><b>"Transaction numbers are only allowed on a replica set member or mongos"</b></summary>

MongoDB is running as a standalone server, which does not support transactions. For local development, start it as a single-node replica set:

```bash
mongod --replSet rs0 --dbpath <your-data-folder>
```

Then, in another terminal (first time only):

```bash
mongosh --eval "rs.initiate()"
```

</details>

<details>
<summary><b>The server cannot connect to MongoDB</b></summary>

- Make sure MongoDB is running.
- Check `MONGO_URI` in `server/.env`.
- On Atlas, confirm that your IP address is on the access list.

</details>

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Make sure the tests pass.
5. Push the branch and open a Pull Request.

---

<div align="center">

Made for students, by students 💙

</div>
