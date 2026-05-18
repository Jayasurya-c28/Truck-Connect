# 🚛 TruckConnect — AI-Powered Smart Logistics Platform

> **Connect loads to drivers smarter** with AI matching, real-time GPS tracking,
> smart route optimization, and a production-ready full-stack architecture.

![TruckConnect Banner](docs/banner.png)

---

## 📋 Table of Contents
- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [AI Engine](#ai-engine)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## 🌟 Overview

TruckConnect is a **full-stack, production-ready** freight marketplace that connects companies needing to transport goods with drivers who can deliver them. It mirrors platforms like Uber Freight and Porter Logistics with an additional AI matching engine and real-time analytics.

### Roles
| Role | Capabilities |
|------|-------------|
| **Company** | Post loads, track deliveries, view analytics, pay drivers |
| **Driver** | Accept loads, update GPS, view earnings, manage documents |
| **Admin** | Manage all users, verify documents, detect fraud, view platform analytics |

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|-----------|---------|
| React 18 + React Router 6 | SPA framework & routing |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Animations & transitions |
| Three.js (@react-three/fiber) | 3D landing page scene |
| Recharts | Analytics dashboards |
| Zustand | Lightweight state management |
| Socket.IO Client | Real-time WebSocket communication |
| Axios | HTTP client with JWT interceptors |

### Backend
| Technology | Purpose |
|-----------|---------|
| FastAPI (Python 3.11) | High-performance REST API |
| SQLAlchemy 2.0 ORM | Database abstraction |
| Alembic | Schema migrations |
| JWT (PyJWT) + bcrypt | Auth & password hashing |
| WebSockets (native) | GPS tracking & live chat |
| Celery + Redis | Background task queue |
| Uvicorn (4 workers) | ASGI production server |

### Database & Infrastructure
| Technology | Purpose |
|-----------|---------|
| PostgreSQL 15 | Primary relational database |
| Redis 7 | Cache, sessions, rate limiting |
| Docker + Docker Compose | Container orchestration |
| Nginx | Reverse proxy + SSL termination |
| GitHub Actions | CI/CD pipeline |
| AWS EC2 | Cloud deployment |
| AWS S3 | Document & file storage |

### AI / ML
| Technology | Purpose |
|-----------|---------|
| Custom scoring engine | Multi-factor load–driver matching |
| Scikit-learn | Anomaly detection (fraud) |
| Pandas + NumPy | Data processing |
| Haversine formula | Distance calculations |

---

## ✨ Features

### 🔐 Authentication
- JWT-based stateless auth (7-day tokens)
- bcrypt password hashing (cost factor 12)
- Role-based access control (RBAC)
- Two-factor authentication support

### 📦 Load Management
- Create loads with source, destination, weight, material type
- Status lifecycle: Pending → Assigned → In Transit → Delivered
- AI-powered driver matching with ranked recommendations
- Deadline management and auto-alerts

### 🚗 Driver Module
- Vehicle registration (Mini Truck / Container / Refrigerated / Heavy Truck)
- Online/offline toggle with live availability
- Accept/reject load offers
- Document upload (license, RC, insurance)

### 📍 Real-Time GPS Tracking
- WebSocket-based live location streaming
- Interactive SVG map with animated vehicle markers
- ETA prediction with traffic multipliers
- Journey progress checkpoints

### 🤖 AI Load Matching Engine
- 6-factor weighted scoring model
- Factors: distance, capacity fit, driver rating, fuel efficiency, completion rate, experience
- Returns top-5 ranked drivers per load
- Match score 0–100 with recommendation label

### 🗺 Route Optimization
- Greedy nearest-neighbour TSP for multi-stop routes
- Cost breakdown: fuel + tolls + time
- Strategies: balanced / fastest / cheapest

### 💳 Payments
- Razorpay, Stripe, PayPal, UPI, Bank Transfer
- Advance booking & driver payout flows
- Invoice generation
- Payment history with receipts

### 💬 Live Chat
- WebSocket real-time messaging
- File/image sharing
- Typing indicators, read receipts
- Quick reply templates

### 📊 Analytics Dashboard
- Monthly revenue & load volume trends
- Delivery success rates (pie chart)
- Top routes performance (horizontal bar)
- Fuel optimization savings
- Performance radar vs industry average

### 🛡 Fraud Detection
- Account age anomaly detection
- Booking volume spike detection
- Payment failure rate monitoring
- GPS spoofing detection
- Duplicate device/IP flagging

### 👔 Admin Panel
- Platform-wide stats & revenue analytics
- User management (activate/suspend/verify)
- Document verification workflow
- Fraud alert queue with severity labels

---

## 📁 Project Structure

```
truckconnect/
├── frontend/                   # React SPA
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── 3d/             # Three.js scenes
│       │   ├── layout/         # Sidebar, DashboardLayout
│       │   └── ui/             # LoadingScreen, shared UI
│       ├── context/            # AuthContext, AppContext
│       ├── pages/              # All route pages
│       ├── styles/             # globals.css
│       ├── App.jsx
│       └── index.js
│
├── backend/                    # FastAPI application
│   ├── routers/                # auth, loads, vehicles, tracking,
│   │                           #   payments, notifications, ratings,
│   │                           #   admin, chat
│   ├── middleware/             # rate_limit, auth
│   ├── models.py               # SQLAlchemy ORM models
│   ├── database.py             # DB connection & session
│   ├── main.py                 # App factory & WebSocket hubs
│   ├── requirements.txt
│   └── Dockerfile
│
├── ml_models/
│   └── ai_engine.py            # Matching, ETA, route optimiser, fraud
│
├── docker/
│   └── nginx.conf
│
├── docs/
│   └── ER_DIAGRAM.md
│
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD pipeline
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local frontend dev)
- Python 3.11+ (for local backend dev)

### Option 1 – Docker Compose (recommended)

```bash
git clone https://github.com/yourusername/truckconnect.git
cd truckconnect

cp .env.example .env
# Edit .env with your API keys

docker compose up --build
```

Open:
- Frontend → http://localhost:3000
- API docs → http://localhost:8000/docs

### Option 2 – Local Development

**Backend:**
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env  # set DATABASE_URL
uvicorn main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env
npm start
```

### Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| Company | company@demo.com | demo123 |
| Driver | driver@demo.com | demo123 |
| Admin | admin@demo.com | demo123 |

---

## 🔐 Environment Variables

Copy `.env.example` to `.env` and fill in all values.
See the [Environment Variables section](#) in the docs for details.

---

## 📡 API Documentation

Once running, visit **http://localhost:8000/docs** for the interactive Swagger UI.

### Key Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get JWT token |
| GET | `/api/loads/` | List loads |
| POST | `/api/loads/` | Create load |
| POST | `/api/loads/{id}/ai-match` | Trigger AI matching |
| PUT | `/api/vehicles/location` | Update GPS location |
| GET | `/api/tracking/{load_id}` | Get tracking history |
| POST | `/api/payments/initiate` | Start payment |
| GET | `/api/admin/stats` | Platform stats (admin) |

### WebSocket Endpoints

| Path | Purpose |
|------|---------|
| `ws://host/ws/tracking/{load_id}` | Live GPS stream |
| `ws://host/ws/chat/{conv_id}` | Real-time chat |
| `ws://host/ws/notifications/{user_id}` | Push notifications |

---

## 🤖 AI Engine

The `ml_models/ai_engine.py` module contains:

### LoadMatchingEngine
Scores each available driver against a load using 6 weighted factors:

| Factor | Weight | Description |
|--------|--------|-------------|
| Distance to pickup | 30% | Haversine distance, driver → pickup |
| Capacity fit | 25% | Optimal fill ratio (target 85%) |
| Driver rating | 20% | Normalized 1–5 star rating |
| Fuel efficiency | 10% | km/litre (higher = better) |
| Completion rate | 10% | Historical delivery success % |
| Experience | 5% | Total loads completed |

### FraudDetector
Rule-based risk scoring:
- New account flag (<24h)
- Booking volume spike (>10 loads/day)
- High payment failure rate (>30%)
- Duplicate device/IP
- GPS spoofing detection

### ETAPredictor
Physics-based ETA with traffic multipliers:
- Morning peak (08:00–10:00): ×1.35
- Evening peak (17:00–20:00): ×1.45
- Night (22:00–06:00): ×0.90

---

## ☁️ Deployment

### AWS EC2

```bash
# On your EC2 instance
sudo apt update && sudo apt install -y docker.io docker-compose-plugin
git clone https://github.com/yourusername/truckconnect.git /opt/truckconnect
cd /opt/truckconnect
cp .env.example .env && nano .env
docker compose up -d
```

### GitHub Actions (automated)
Push to `main` branch → tests run → Docker images build → deploy to EC2 via SSH.

Configure these GitHub Secrets:
- `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`
- `REACT_APP_API_URL`, `APP_URL`
- `SLACK_WEBHOOK` (optional)

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'feat: add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with ❤️ by the TruckConnect Team<br>
  <strong>TruckConnect v2.0 — Logistics Reimagined</strong>
</p>
#   T r u c k - C o n n e c t  
 