<div align="center">

# FinGenius

**Production-Grade AI-Powered Personal Finance & Wealth Intelligence Platform**

[![Frontend](https://img.shields.io/badge/Frontend-Next.js%2016%20%7C%20React%2019-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express.js-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Language](https://img.shields.io/badge/Language-TypeScript%205-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Database](https://img.shields.io/badge/Database-MongoDB%20%7C%20Mongoose%209-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Styling](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![AI Engine](https://img.shields.io/badge/AI-Groq%20Cloud%20LLM%20%26%20Vision-F55036?style=for-the-badge&logo=groq&logoColor=white)](https://groq.com/)
[![Payments](https://img.shields.io/badge/Payments-Razorpay-0C2340?style=for-the-badge&logo=razorpay&logoColor=white)](https://razorpay.com/)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<p align="center">
  An AI-powered personal finance platform designed to track transactions, optimize household budgets, automate Indian tax planning, analyze mutual fund portfolios, and guide users toward Financial Independence (FIRE).
</p>

[Key Features](#key-features) •
[System Architecture](#system-architecture) •
[Installation & Setup](#installation-and-setup) •
[API Reference](#api-documentation) •
[Security Architecture](#authentication-and-security) •
[Author](#author)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Folder Structure](#project-folder-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [API Documentation](#api-documentation)
- [Authentication and Security](#authentication-and-security)
- [Database Design](#database-design)
- [AI Integration (Groq Cloud)](#ai-integration)
- [Payment Gateway (Razorpay)](#payment-integration)
- [Screenshots & UI Showcase](#screenshots-and-demo)
- [Deployment Guide](#deployment-guide)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Overview

Managing personal finances across multiple bank accounts, credit cards, mutual fund investments, and tax regimes is fragmented and complex. Most budgeting tools only record historical expenses without giving users actionable intelligence on how to grow wealth, reduce tax liabilities, or retire early.

**FinGenius** is an engineering-driven, full-stack fintech platform designed to solve these challenges. Built on a decoupled monorepo architecture with a **Next.js 16** frontend and an **Express.js + TypeScript** backend, FinGenius bridges raw transaction tracking with machine learning-backed financial advisory:

- **Automated Expense Tracking & Document Extraction**: Users can manually record transactions or snap receipts using their device camera. Receipts are analyzed with **Groq LLaMA 3.2 Vision** to automatically extract amounts, merchants, dates, and categories.
- **Holistic Financial Health Evaluation**: Beyond a simple net worth calculation, FinGenius computes a composite 0–100 Financial Health Score evaluating emergency liquidity, debt-to-asset ratios, savings rate, and insurance coverage.
- **Indian Tax Optimization**: A dedicated Tax Wizard evaluates salary slips and Form 16 documents, calculating Old vs. New Tax Regime obligations for FY 2024–25 and recommending deductions under Sections 80C, 80D, and NPS.
- **Portfolio X-Ray**: Parses Mutual Fund Consolidated Account Statements (CAS), projecting portfolio XIRR against benchmark indices, analyzing equity/debt splits, and generating automated 3-step rebalancing plans.
- **Dual-Income Household Syncing**: Unique household pairing allows partners to synchronize assets, optimize rent/HRA distribution, match corporate NPS allocations, and plan dual-income SIP strategies.

---

## Key Features

### 1. Secure Authentication & Session Management
- Custom token authentication utilizing **jose** JWT and **bcryptjs** (12 salt rounds).
- Tokens are delivered via secure, `HttpOnly`, `SameSite=Lax` cookies (`fingenius_session`) with fallback support for standard `Authorization: Bearer <token>` headers.
- Real-time server-side session revocation backed by a per-user `tokenVersion` counter, ensuring that logout immediately invalidates all issued session tokens across devices.

### 2. Overview Dashboard & AI Health Score
- High-level financial KPIs: Monthly Income, Monthly Expenses, and calculated Monthly Savings.
- Real-time interactive charts powered by **Recharts**: Area charts for multi-month savings trends and donut breakdown charts for expense categories.
- Proprietary 0–100 Financial Health Score evaluating 6 key dimensions:
  1. *Savings Rate* (25 pts)
  2. *Emergency Fund Coverage* (15 pts)
  3. *Investment Stance & Risk Profile* (15 pts)
  4. *Debt-to-Asset Health* (15 pts)
  5. *Insurance Coverage* (15 pts)
  6. *Tax Efficiency & Retirement Trajectory* (15 pts)

### 3. Comprehensive Transaction Tracking
- Dual-mode transaction entry: fast manual entry and camera-based receipt scanning.
- Full CRUD operations with instant search, category filtering, and responsive pagination/infinite scroll.
- Persistent categorization (Food, Shopping, Travel, Health, Bills, Others) and recurring transaction tagging.

### 4. Vision Receipt OCR & Document Ingestion
- Upload scanned invoices, grocery slips, or restaurant bills directly from mobile or desktop.
- Powered by **Groq LLaMA 3.2 11B Vision** to extract merchant names, line totals, transaction dates, and expense classification.
- Heuristic fallback validation guarantees schema stability even during temporary AI service limits.

### 5. Dynamic Budget Planner
- Category-level spending limits with real-time budget utilization meters.
- Visual alerts and animated progress bars when category spending approaches or exceeds 80% and 100% thresholds.
- Unique compound indexes enforce single budget definitions per category per user in MongoDB.

### 6. Subscription Tracking & Calendar
- Track active, paused, and cancelled software, OTT, and recurring household subscriptions.
- Visual timeline showing upcoming billing dates, cadence indicators (Monthly, Annual), and projected annual cost burden.

### 7. AI Financial Coach
- Context-aware behavioral finance chat assistant powered by **Groq Cloud LLMs**.
- Analyzes user's actual spending history and wealth profile to suggest high-impact nudges.
- Pre-built life event scenario simulators:
  - *Year-End Bonus*: Splits windfalls across debt liquidation, index investments, and discretionary spending.
  - *Marriage*: Aligns joint accounts and shared financial goals.
  - *New Baby*: Recommends term cover expansion and 529/child education funds.
  - *Inheritance*: Formulates lump-sum deployment strategies while mitigating lifestyle creep.

### 8. Tax Wizard (FY 2024–25 Indian Tax Regime)
- Side-by-side comparative tax simulation for the Indian Old Tax Regime vs. New Tax Regime.
- Automated deduction audit for Section 80C, Section 80D, standard deductions, and National Pension System (NPS).
- Evaluates raw text from salary slips or manual Gross Annual Income, ranking tax-saving investments (ELSS, PPF, NPS, VPF, Sukanya Samriddhi) according to user risk profile.

### 9. Portfolio X-Ray
- PDF / text Consolidated Account Statement (CAS) ingestion powered by `pdf-parse` and Groq AI.
- Computes estimated Portfolio XIRR and compares it to benchmark return rates.
- Displays asset allocation split (Equity vs. Debt) and generates actionable 3-step rebalancing instructions (Buy / Sell / Hold).

### 10. FIRE Calculator (Financial Independence, Retire Early)
- Interactive retirement simulation based on the 4% Safe Withdrawal Rule (25× annual expenses).
- Real-time sliders for Current Age, Target Retirement Age, Current Net Worth, Monthly Savings, and Expected Real Return.
- Responsive projection chart visualizing portfolio compounding vs. the FIRE milestone threshold.

### 11. Couple's Money Planner & Household Sync
- Household pairing system via cryptographic UUID `household_id`.
- Partners link accounts to calculate consolidated net worth without merging login credentials.
- AI Joint Optimizer advises on HRA exemption maximization, corporate NPS matching, and proportional SIP split ratios.

### 12. Billing, Subscription Tiers & Razorpay Checkout
- Integrated with **Razorpay Payment Gateway** for FinGenius Premium upgrades (₹199/month).
- Full cryptographic signature verification using HMAC SHA-256 for both client-side checkout callbacks and incoming server webhooks.
- Automatic entitlement calculation (+30 days active premium access).
- Built-in Development Simulated Mode for safe offline testing without external payment gateway latency.

### 13. Responsive Cross-Device Experience
- 100% fluid responsive design tested across 320px mobile viewports up to 1920px+ ultra-wide monitors.
- Mobile drawer navigation with backdrop scroll lock and iOS safe-area bottom inset padding (`env(safe-area-inset-bottom)`).
- Input font sizing safeguards (`16px` base on mobile) to prevent intrusive iOS Safari auto-zoom.

---

## Technology Stack

| Layer | Technology | Version | Purpose in FinGenius |
|---|---|---|---|
| **Frontend Framework** | Next.js (App Router) | `16.2.1` | Server-rendered presentation layer, client routing, API proxy rewrites |
| **UI Library** | React | `19.2.4` | Modern component architecture, React 19 concurrent features |
| **Language** | TypeScript | `5.x` | End-to-end static typing, shared interfaces, and runtime safety |
| **Styling** | Tailwind CSS | `v4.x` | Mobile-first utility styling, custom responsive tokens, theme variables |
| **Visualizations** | Recharts | `3.8.0` | Responsive financial charts (AreaChart, Donut, Custom Tooltips) |
| **Icons & Motion** | Lucide React & Framer Motion | `0.577.0` / `12.38.0` | Clean fintech iconography and fluid page/modal transitions |
| **Backend Runtime** | Node.js | `>= 18.x` | Scalable JavaScript runtime for server processes |
| **API Server** | Express.js | `4.21.2` | REST API routing, middleware chaining, and HTTP request handling |
| **Database** | MongoDB & Mongoose | `9.12.1` | NoSQL document storage, schema validation, compound indexing |
| **Authentication** | jose & bcryptjs | `6.2.17` / `3.0.3` | Cryptographic JWT signing (HS256) and salted password hashing |
| **AI Cloud Engine** | Groq SDK | `1.1.1` | Ultra-fast LLaMA 3.3 and Vision inference for advisory and OCR |
| **Payment Gateway** | Razorpay SDK | `2.9.6` | Order generation, checkout payments, and webhook verification |
| **Security Middleware** | Helmet, CORS, Rate Limit | `8.0.0` / `2.8.5` / `7.5.0` | HTTP security headers, CORS origin control, brute-force defense |
| **Document Processing** | pdf-parse & multer | `2.4.5` / `1.4.5` | In-memory multipart upload handling and PDF text extraction |

---

## System Architecture

FinGenius is designed as a decoupled system where presentation and business logic are isolated into two independent applications within an npm workspace:

```mermaid
flowchart TD
    subgraph Client["User Devices"]
        Mobile["Mobile Browser (320px+)"]
        Desktop["Desktop Browser (1024px+)"]
    end

    subgraph Frontend["Frontend Layer (Next.js 16 - Port 3000)"]
        Pages["App Router Pages (/dashboard, /login)"]
        Context["Auth & Sidebar State Context"]
        ApiClient["Centralized API Client (fetchApi)"]
        Rewrites["Next.js Proxy Rewrites (/api/*)"]
    end

    subgraph Backend["Backend API Layer (Express.js - Port 5000)"]
        Security["Security Middleware (Helmet, CORS, NoSQL Sanitizer)"]
        AuthGuard["Auth & Session Guard (jose JWT + TokenVersion)"]
        Controllers["Resource Controllers (Transactions, Tax, Portfolio)"]
        Services["Business Services (PaymentService, AIService)"]
    end

    subgraph Database["Data Persistence"]
        Mongo[("MongoDB Atlas Database")]
    end

    subgraph External["External Cloud Services"]
        Groq["Groq Cloud AI (LLaMA 3.3 & Vision)"]
        Razorpay["Razorpay Payment Gateway"]
    end

    Client -->|HTTPS / WSS| Pages
    Pages --> Context
    Context --> ApiClient
    ApiClient -->|HttpOnly Cookies| Rewrites
    Rewrites -->|REST Requests| Security
    Security --> AuthGuard
    AuthGuard --> Controllers
    Controllers --> Services
    Services -->|Mongoose ODM| Mongo
    Services -->|Inference Prompts| Groq
    Services -->|Orders & Signatures| Razorpay
```

### Architectural Principles:
1. **Decoupled Deployment**: The frontend and backend can be hosted on different domains or platforms. Communication occurs over standard REST APIs secured with CORS whitelists and HttpOnly session cookies.
2. **Stateless Scalability**: User state is securely stored in JWT claims while the database tracks session revocation via a single lightweight integer (`tokenVersion`).
3. **Resilient AI Pipeline**: All AI prompts are wrapped in an `AI_SECURITY_DIRECTIVE` that neutralizes prompt injection from user-uploaded documents and validates outputs against strict JSON schemas.

---

## Project Folder Structure

```
fingenius/
├── .env.example                     # Root environment configuration template
├── .gitignore                       # Git exclusion rules for monorepo
├── package.json                     # Root npm workspace configuration (frontend + backend)
├── package-lock.json                # Locked dependency tree
├── LICENSE                          # MIT License
├── README.md                        # Documentation
│
├── frontend/                        # Next.js 16 Presentation Layer (Port 3000)
│   ├── public/                      # Static assets, branding logos, icons
│   ├── src/
│   │   ├── app/                     # App Router pages and layouts
│   │   │   ├── dashboard/           # Authenticated financial dashboard pages
│   │   │   │   ├── billing/         # Razorpay checkout & subscription management
│   │   │   │   ├── budgets/         # Budget limit planner
│   │   │   │   ├── coach/           # AI Coach chat interface
│   │   │   │   ├── fire/            # Financial Independence Retire Early calculator
│   │   │   │   ├── portfolio/       # Mutual fund CAS portfolio analyzer
│   │   │   │   ├── profile/         # Wealth profile & household sync settings
│   │   │   │   ├── subscriptions/   # Recurring subscription manager
│   │   │   │   ├── tax/             # Old vs. New Tax Regime wizard
│   │   │   │   ├── layout.tsx       # Dashboard shell with SidebarProvider & Header
│   │   │   │   └── page.tsx         # Dashboard overview (KPIs, Recharts, Transactions)
│   │   │   ├── login/               # Authentication (Sign In & Sign Up)
│   │   │   ├── globals.css          # Tailwind CSS v4 styling rules
│   │   │   ├── layout.tsx           # Root HTML layout shell
│   │   │   └── page.tsx             # Public marketing landing page
│   │   ├── components/              # Reusable UI components
│   │   │   ├── DashboardCharts.tsx  # Area & Donut charts
│   │   │   ├── DashboardHeader.tsx  # Top header with mobile hamburger trigger
│   │   │   ├── HealthScoreWizard.tsx# Financial health score assessment modal
│   │   │   ├── JointOptimizer.tsx   # Dual-income household planner widget
│   │   │   ├── ReceiptScanner.tsx   # Camera capture & receipt OCR trigger
│   │   │   ├── Sidebar.tsx          # Responsive navigation drawer & desktop sidebar
│   │   │   ├── TransactionList.tsx  # Transaction list with touchscreen actions
│   │   │   └── TransactionModal.tsx # Keyboard-aware transaction modal
│   │   ├── context/                 # React Context providers (AuthContext, SidebarContext)
│   │   ├── lib/
│   │   │   ├── api.ts               # Centralized fetchApi client (credentials: 'include')
│   │   │   └── db.ts                # Client-side data access adapter
│   │   └── types/                   # Frontend TypeScript interfaces
│   ├── next.config.ts               # Next.js config with API proxy rewrites
│   ├── package.json                 # Frontend dependencies
│   ├── postcss.config.mjs           # PostCSS configuration for Tailwind
│   ├── tsconfig.json                # Frontend TypeScript configuration
│   └── .env.example                 # Frontend environment template
│
├── backend/                         # Express.js REST API Server (Port 5000)
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts          # Mongoose connection pooling & retry logic
│   │   │   └── environment.ts       # Type-safe environment loader
│   │   ├── controllers/             # HTTP request handlers
│   │   │   ├── auth.controller.ts   # Signup, login, logout, active session
│   │   │   ├── coach.controller.ts  # AI Coach advisor
│   │   │   ├── razorpay.controller.ts # Order creation, payment verify, webhooks
│   │   │   ├── tax.controller.ts    # Tax regime comparison & deduction audit
│   │   │   ├── portfolio.controller.ts # CAS statement analyzer
│   │   │   └── transaction.controller.ts # Transaction CRUD
│   │   ├── middleware/              # Security and validation middleware
│   │   │   ├── auth.middleware.ts   # jose JWT verification & premium tier guard
│   │   │   ├── csrf.middleware.ts   # Custom Origin / Referer CSRF protection
│   │   │   ├── error.middleware.ts  # Centralized error handler
│   │   │   ├── rateLimiter.ts       # Granular API, Auth, AI & Checkout rate limiters
│   │   │   └── sanitize.middleware.ts # NoSQL query operator sanitizer ($ and .)
│   │   ├── models/                  # Mongoose data models & schemas
│   │   │   ├── User.ts              # User account & wealth profile
│   │   │   ├── Transaction.ts       # Financial transactions
│   │   │   ├── Budget.ts            # Category budget limits
│   │   │   ├── Subscription.ts      # Recurring subscriptions
│   │   │   ├── Payment.ts           # Razorpay payment records
│   │   │   ├── WebhookEvent.ts      # Webhook idempotency audit log
│   │   │   └── AIAdvice.ts          # AI Coach conversation history
│   │   ├── routes/                  # Express route routers
│   │   ├── services/                # Business logic, Groq AI, and Razorpay
│   │   │   ├── ai.service.ts        # Groq LLaMA & Vision integration
│   │   │   └── payment.service.ts   # Razorpay orders and signature verification
│   │   ├── utils/                   # Cryptography, JWT tokens, and PDF parsing
│   │   ├── validators/              # Schema validation middleware
│   │   ├── app.ts                   # Express application setup
│   │   └── server.ts                # Server startup and database bootstrap
│   ├── package.json                 # Backend dependencies
│   ├── tsconfig.json                # Backend TypeScript configuration
│   └── .env.example                 # Backend environment template
│
└── scripts/                         # Operational verification & migration scripts
    ├── api-security-penetration-test.ts # Automated API penetration testing suite
    ├── test-security-remediation.ts     # Security hardening verification
    └── migrate-firestore-to-mongodb.ts  # Legacy database migration utility
```

---

## Installation and Setup

### Prerequisites
Before running FinGenius locally, make sure you have installed:
- **Node.js**: `v18.17.0` or higher (`v20.x` recommended)
- **npm**: `v9.x` or higher
- **MongoDB**: A running local MongoDB instance (`mongodb://localhost:27017/fingenius`) or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster connection string.
- **Groq API Key**: A free API key from [Groq Console](https://console.groq.com/).
- **Razorpay Test Keys**: A free test key pair from [Razorpay Dashboard](https://dashboard.razorpay.com/).

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/Deathman2005/fingenius.git
cd fingenius
```

---

### Step 2: Install Dependencies
Install all workspace dependencies across both the frontend and backend using a single command from the monorepo root:
```bash
npm install
```

---

### Step 3: Configure Environment Variables

1. **Frontend Environment File**  
   Create `frontend/.env.local`:
   ```bash
   cp frontend/.env.example frontend/.env.local
   ```
   Edit `frontend/.env.local` to point to the backend server and your public Razorpay test key:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_YourKeyIdHere
   ```

2. **Backend Environment File**  
   Create `backend/.env`:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Edit `backend/.env` with your MongoDB connection string, session secret, and API keys:
   ```env
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/fingenius?retryWrites=true&w=majority
   SESSION_SECRET=your_super_secret_session_jwt_key_at_least_32_characters_long
   RAZORPAY_KEY_ID=rzp_test_YourKeyIdHere
   RAZORPAY_KEY_SECRET=YourRazorpaySecretKeyHere
   RAZORPAY_WEBHOOK_SECRET=YourRazorpayWebhookSecretHere
   GROQ_API_KEY=gsk_YourGroqCloudApiKeyHere
   CRON_SECRET=your_secure_cron_secret_token_here
   ```

> [!NOTE]
> Generate a strong 32-character session secret easily using OpenSSL:
> ```bash
> openssl rand -base64 32
> ```

---

### Step 4: Run the Development Servers

You can start both applications using the workspace scripts:

#### Option A: Run Services Concurrently in Separate Terminals (Recommended)
```bash
# Terminal 1 — Start the Express Backend (Port 5000)
npm run dev:backend

# Terminal 2 — Start the Next.js Frontend (Port 3000)
npm run dev:frontend
```

#### Option B: Start the Frontend directly from root
```bash
npm run dev
```

---

### Step 5: Access the Application
- **Frontend Application**: Open [http://localhost:3000](http://localhost:3000) in your browser.
- **Backend Health Check**: Open [http://localhost:5000/api/health](http://localhost:5000/api/health) to verify API status.

---

### Building for Production

Compile both the frontend and backend applications:
```bash
# Build all workspaces
npm run build

# Or build individually
npm run build:backend
npm run build:frontend
```

Start the compiled production servers:
```bash
# Start backend production server (Port 5000)
npm run start:backend

# Start frontend production server (Port 3000)
npm run start:frontend
```

---

## Environment Variables

### Frontend Configuration (`frontend/.env.local`)

| Variable Name | Required | Default Value | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Yes** | `http://localhost:5000` | Target URL for Express API calls and proxy rewrites |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | **Yes** | `rzp_test_...` | Public Razorpay Key ID used by client-side checkout modal |

---

### Backend Configuration (`backend/.env`)

| Variable Name | Required | Example Placeholder | Purpose |
|---|---|---|---|
| `PORT` | No | `5000` | Port on which the Express HTTP server listens |
| `NODE_ENV` | **Yes** | `development` / `production` | Node environment flag controlling logging and CORS mode |
| `FRONTEND_URL` | **Yes** | `http://localhost:3000` | Origin whitelisted for CORS and CSRF validation |
| `MONGODB_URI` | **Yes** | `mongodb+srv://user:pass@cluster.mongodb.net/fingenius` | MongoDB Atlas or local connection string |
| `SESSION_SECRET` | **Yes** | `openssl rand -base64 32` | Cryptographic secret key used by `jose` to sign JWT session cookies |
| `RAZORPAY_KEY_ID` | **Yes** | `rzp_test_...` | Private server Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | **Yes** | `SecretKey_...` | Secret key used to verify payment and order signatures |
| `RAZORPAY_WEBHOOK_SECRET`| No | `WebhookSecret_...` | Secret key used to verify incoming webhook payloads |
| `GROQ_API_KEY` | **Yes** | `gsk_...` | API key from Groq Console for LLM and Vision models |
| `GROQ_MODEL` | No | `qwen/qwen3.8-27b` | Override default Groq LLM text model |
| `CRON_SECRET` | No | `cron_token_...` | Bearer token required to invoke scheduled `/api/cron/*` endpoints |

---

## API Documentation

All backend API endpoints are versioned under the `/api` prefix. Requests to protected endpoints require a valid `fingenius_session` cookie or `Authorization: Bearer <token>` header.

### 1. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description | Request Body / Parameters |
|---|---|---|---|---|
| `POST` | `/api/auth/signup` | Public (Rate Limited) | Register a new user account | `{ "username": "alex", "password": "securePassword123", "email": "alex@example.com", "full_name": "Alex Mercer" }` |
| `POST` | `/api/auth/login` | Public (Rate Limited) | Authenticate user and issue session cookie | `{ "username": "alex", "password": "securePassword123" }` |
| `POST` | `/api/auth/logout` | Authenticated | Revoke session and clear session cookie | None |
| `GET` | `/api/auth/me` | Authenticated | Fetch active user session details and tier | None |

---

### 2. User & Wealth Profile (`/api/users` & `/api/profile`)

| Method | Endpoint | Access | Description | Request Body / Parameters |
|---|---|---|---|---|
| `GET` | `/api/profile` | Authenticated | Retrieve current user's wealth profile | None |
| `PUT` | `/api/profile` | Authenticated | Update user financial figures and risk profile | `{ "assets": 500000, "debt": 50000, "emergency_fund": 150000, "monthly_income": 85000, "risk_profile": "moderate" }` |
| `GET` | `/api/partner` | Authenticated | Fetch partner account sharing the same household | None |

---

### 3. Transactions (`/api/transactions`)

| Method | Endpoint | Access | Description | Request Body / Parameters |
|---|---|---|---|---|
| `GET` | `/api/transactions` | Authenticated | List all user transactions (sorted by date desc) | Optional query: `?type=expense&category=Food` |
| `POST` | `/api/transactions` | Authenticated | Create a new income or expense transaction | `{ "amount": 1250, "type": "expense", "category": "Food", "date": "2026-11-20", "note": "Dinner", "is_recurring": false }` |
| `PUT` | `/api/transactions/:id` | Authenticated | Update an existing transaction (enforces ownership) | Partial transaction fields |
| `DELETE`| `/api/transactions/:id` | Authenticated | Delete a transaction record (enforces ownership) | None |

---

### 4. Budgets (`/api/budgets`)

| Method | Endpoint | Access | Description | Request Body / Parameters |
|---|---|---|---|---|
| `GET` | `/api/budgets` | Authenticated | Fetch all category budget limits | None |
| `POST` | `/api/budgets` | Authenticated | Upsert spending limit for a specific category | `{ "category": "Food", "limit_amount": 15000, "period": "monthly" }` |

---

### 5. Subscriptions (`/api/subscriptions`)

| Method | Endpoint | Access | Description | Request Body / Parameters |
|---|---|---|---|---|
| `GET` | `/api/subscriptions` | Authenticated | List all active/paused subscriptions | None |
| `POST` | `/api/subscriptions` | Authenticated | Register a new recurring subscription | `{ "name": "Netflix", "amount": 649, "category": "Entertainment", "billing_cycle": "monthly" }` |
| `PUT` | `/api/subscriptions/:id`| Authenticated | Update subscription details or status | `{ "status": "cancelled" }` |
| `DELETE`| `/api/subscriptions/:id`| Authenticated | Delete subscription record | None |

---

### 6. AI Features (Groq Powered)

| Method | Endpoint | Access | Description | Payload Format |
|---|---|---|---|---|
| `POST` | `/api/coach` | **Premium Required** | AI Coach financial insights & life-event advisory | `{ "event": "bonus" }` or `{}` |
| `POST` | `/api/tax` | **Premium Required** | Old vs. New Tax Regime comparison & deductions | Multipart `file` (Form 16/salary slip) OR `{ "manualIncome": 1200000 }` |
| `POST` | `/api/portfolio` | **Premium Required** | Mutual Fund CAS portfolio XIRR & rebalancing plan | Multipart `file` (CAS PDF document) |
| `POST` | `/api/ocr` | Authenticated | Groq Vision receipt extraction | `{ "image": "data:image/jpeg;base64,..." }` |
| `POST` | `/api/joint-optimize` | Authenticated | Dual-income household HRA & SIP strategy optimizer| None (reads user and linked partner profile) |

---

### 7. Razorpay Payments (`/api/razorpay`)

| Method | Endpoint | Access | Description | Request Body / Parameters |
|---|---|---|---|---|
| `POST` | `/api/razorpay/checkout` | Authenticated | Generate a new ₹199 Razorpay Order | None |
| `POST` | `/api/razorpay/verify` | Authenticated | Verify HMAC SHA-256 signature and unlock Premium | `{ "razorpay_order_id": "order_...", "razorpay_payment_id": "pay_...", "razorpay_signature": "..." }` |
| `POST` | `/api/razorpay/webhook` | Webhook Secret | Idempotent webhook listener for asynchronous capture | Raw webhook body with `x-razorpay-signature` |

---

### 8. System & Utilities

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns service health status and timestamp (`{"status": "ok"}`) |
| `GET` | `/api/cron/notifications` | Bearer Token | Automated daily budget monitor (`Authorization: Bearer <CRON_SECRET>`) |

---

## Authentication and Security

FinGenius implements defensive engineering practices across both the frontend and backend:

### 1. Cryptographic Password Hashing
- User passwords are never stored in plaintext. Passwords are salted and hashed using **bcryptjs** with an intentional cost factor of **12 rounds**, resisting brute-force and dictionary attacks.
- The `passwordHash` field is configured with `select: false` in the Mongoose User schema, preventing accidental exposure in database queries.

### 2. Stateless JWT Session Tokens & Immediate Revocation
- Sessions are issued as JSON Web Tokens signed with **jose** using **HS256** and a 32-byte secret key.
- Tokens expire after **7 days** and are transmitted in `HttpOnly`, `SameSite=Lax` cookies, shielding them from cross-site scripting (XSS) extraction.
- **Immediate Server-Side Revocation**: Each user has an integer `tokenVersion` stored in MongoDB. When a user logs out, their `tokenVersion` is incremented. Any previous token matching an outdated version is instantly rejected on the next request.

### 3. Cross-Site Request Forgery (CSRF) Mitigation
- The backend enforces a custom CSRF protection middleware (`csrf.middleware.ts`) on all state-changing HTTP methods (`POST`, `PUT`, `DELETE`, `PATCH`).
- Requests originating from browsers must present an `Origin` or `Referer` header matching the authorized `FRONTEND_URL`.

### 4. Injection Protection (NoSQL & Prompt Injection)
- **NoSQL Operator Sanitizer**: A global Express middleware (`sanitize.middleware.ts`) recursively sanitizes request payloads, stripping keys beginning with `$` or containing `.`, mitigating MongoDB query operator injection.
- **AI Prompt Injection Defense**: User-supplied strings and extracted OCR documents are sanitized by stripping unprintable control characters and neutralizing `<document_context>` XML delimiters. All prompts strictly isolate untrusted data inside guarded tags under an unyielding `AI_SECURITY_DIRECTIVE`.

### 5. Multi-Tier Rate Limiting
Granular in-memory rate limiters protect the API from denial-of-service and brute-force attempts:
- **Global API Limiter**: 120 requests/minute per IP.
- **Authentication Limiter**: 30 login/signup attempts per 15 minutes per IP.
- **AI Engine Limiter**: 25 inference requests per 15 minutes per IP.
- **Checkout Limiter**: 15 order creations per 15 minutes per IP.

### 6. Payment Signature Verification
- Razorpay order callbacks and webhooks require mathematical verification of the HMAC SHA-256 signature using the secret key before user privileges are granted.
- Webhook events are tracked in a dedicated `WebhookEvent` collection to guarantee **idempotency**, preventing double-crediting if Razorpay retries webhook deliveries.

---

## Database Design

FinGenius uses **MongoDB Atlas** managed through **Mongoose 9**. The database design uses targeted schemas and compound indexes to deliver sub-millisecond queries:

```mermaid
erDiagram
    USER ||--o{ TRANSACTION : owns
    USER ||--o{ BUDGET : defines
    USER ||--o{ SUBSCRIPTION : manages
    USER ||--o{ PAYMENT : executes
    USER ||--o{ AI_ADVICE : generates
    USER ||--o| USER : "partners with (household_id)"

    USER {
        ObjectId _id PK
        string username UK
        string email
        string passwordHash
        string tier "free | premium"
        date premiumExpiresAt
        int tokenVersion
        number assets
        number debt
        number emergency_fund
        number monthly_income
        string risk_profile
        string household_id FK
    }

    TRANSACTION {
        ObjectId _id PK
        ObjectId userId FK
        number amount
        string type "income | expense"
        string category
        string date "YYYY-MM-DD"
        boolean is_recurring
        string note
    }

    BUDGET {
        ObjectId _id PK
        ObjectId userId FK
        string category
        number limit_amount
        string period
    }

    SUBSCRIPTION {
        ObjectId _id PK
        ObjectId userId FK
        string name
        number amount
        string category
        string billing_cycle
        string status "active | paused | cancelled"
    }

    PAYMENT {
        ObjectId _id PK
        ObjectId userId FK
        string razorpayOrderId UK
        string razorpayPaymentId UK
        number amount
        string status "created | captured | failed"
    }
```

### Key Models & Indexes:
1. **User (`User.ts`)**:
   - Stores account credentials, wealth parameters (assets, debt, emergency fund), and household pairing ID.
   - Compound Index: `{ household_id: 1, _id: 1 }` enables instantaneous partner discovery without full table scans.
2. **Transaction (`Transaction.ts`)**:
   - Records all financial movements.
   - Compound Indexes: `{ userId: 1, date: -1 }` for rapid timeline feeds and `{ userId: 1, category: 1, type: 1 }` for category breakdowns.
3. **Budget (`Budget.ts`)**:
   - Stores category spending limits.
   - Unique Compound Index: `{ userId: 1, category: 1 }` prevents duplicate budget rules for the same category.
4. **Payment (`Payment.ts`) & WebhookEvent (`WebhookEvent.ts`)**:
   - Tracks Razorpay payment lifecycles and stores raw payloads for financial auditing and webhook replay protection.

---

## AI Integration

FinGenius integrates **Groq Cloud** to deliver low-latency inference using open-weights models:

- **Text Model**: `qwen/qwen3.8-27b` (or configured `GROQ_MODEL`)
- **Vision Model**: `llama-3.2-11b-vision-preview`

### Workflows:
1. **Financial Coach Advisory**: Combines recent user transaction summaries and current net worth metrics, outputting concise behavioral nudges formatted in under four sentences.
2. **Tax Wizard Analysis**: Processes extracted Form 16 text, running comparative calculations for FY 2024–25 and returning structured JSON containing estimated taxes, optimal regime selection, and ranked investment strategies.
3. **Portfolio X-Ray**: Ingests mutual fund statement data extracted via `pdf-parse`, computing equity/debt distribution, estimated XIRR, and 3-step rebalancing advice.
4. **Receipt OCR**: Groq Vision takes base64-encoded receipt images, parsing out line items, merchant name, category, and date directly into structured JSON.

> [!IMPORTANT]
> **Financial Disclaimer**: AI-generated suggestions, regime comparisons, and portfolio rebalancing recommendations are provided strictly for educational and informational purposes. FinGenius does not execute trades or provide SEBI-registered investment advice.

---

## Payment Integration

FinGenius uses **Razorpay** to manage subscriptions to its **Premium Wealth Advisory** tier (₹199/month):

```mermaid
sequenceDiagram
    autonumber
    actor User as User Browser
    participant FE as Next.js Frontend
    participant BE as Express.js Backend
    participant RZP as Razorpay Gateway
    participant DB as MongoDB Atlas

    User->>FE: Click "Upgrade to Premium"
    FE->>BE: POST /api/razorpay/checkout
    BE->>RZP: razorpay.orders.create(₹199)
    RZP-->>BE: Return order_id
    BE->>DB: Create Payment record (status: 'created')
    BE-->>FE: Return order_id & public key
    FE->>User: Open Razorpay Checkout Modal
    User->>RZP: Complete Card / UPI Payment
    RZP-->>FE: Return payment_id & signature
    FE->>BE: POST /api/razorpay/verify
    BE->>BE: Verify HMAC SHA-256 Signature
    BE->>DB: Update Payment (status: 'captured')
    BE->>DB: Update User (tier: 'premium', expires: +30 days)
    BE-->>FE: Return Success & Updated Tier
    FE->>User: Unlock Premium Features (Coach, Tax, Portfolio)
```

- **Offline Development Mode**: When Razorpay test keys are absent or rejected in non-production environments, the backend activates a simulated checkout flow (`order_sim_*`), allowing end-to-end testing of premium features without blocking development.

---

## Screenshots and Demo

### 1. Public Landing Page & Interactive Dashboard Preview
The modern public landing page introduces users to the platform's core capabilities, accompanied by a dynamic preview of the wealth dashboard:

```
+-------------------------------------------------------------------------+
|  [Logo] FinGenius         Features   Pricing   About   FAQ    [Sign In]  |
|                                                                         |
|      Master Your Money With Real-Time Intelligence & AI Advisory        |
|      Track expenses, optimize taxes, and plan for early retirement.     |
|                                                                         |
|      +-----------------------------------------------------------+      |
|      |  Total Net Worth     AI Wealth Score     Est. Retirement  |      |
|      |    ₹12,45,200             94/100             8 Years      |      |
|      |                                                           |      |
|      |  [===== Savings Trends =====]  [== Expense Breakdown ==]  |      |
|      +-----------------------------------------------------------+      |
+-------------------------------------------------------------------------+
```

### 2. Overview Dashboard (`/dashboard`)
Displays monthly inflows and outflows, the 0–100 AI Health Score, and the branded `#362DAA` greeting banner with fast receipt upload actions:

```
+-------------------------------------------------------------------------+
|  Overview                                           [User Profile Chip] |
|                                                                         |
|  +===================================================================+  |
|  |  Welcome back, Alex!                                              |  |
|  |  Your AI mentor is ready. Track spending and reach freedom.       |  |
|  |                            [📷 Scan Receipt]   [+ Add Manual]     |  |
|  +===================================================================+  |
|                                                                         |
|  [ Monthly Expenses ]     [ Monthly Income ]     [ AI Health Score ]    |
|        ₹34,200                  ₹95,000                84 / 100         |
|                                                                         |
|  [ Savings Trends Chart ]                [ Category Donut Chart ]       |
+-------------------------------------------------------------------------+
```

*(Visual captures and UI demonstrations are located in `frontend/public/`.)*

---

## Deployment Guide

FinGenius is engineered for straightforward deployment on cloud platforms like **Vercel** (Frontend) and **Render** / **Railway** (Backend):

### Deploying the Backend (Render / Railway / VPS)
1. Set the root directory to `backend`.
2. Build command:
   ```bash
   npm install && npm run build
   ```
3. Start command:
   ```bash
   npm run start
   ```
4. Set production environment variables in your hosting dashboard:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `FRONTEND_URL=https://your-fingenius-frontend.vercel.app`
   - `MONGODB_URI=mongodb+srv://...`
   - `SESSION_SECRET=...`
   - `RAZORPAY_KEY_ID=...`
   - `RAZORPAY_KEY_SECRET=...`
   - `GROQ_API_KEY=...`

---

### Deploying the Frontend (Vercel)
1. Import the repository on [Vercel](https://vercel.com/) and set the root directory to `frontend`.
2. Framework Preset: **Next.js**.
3. Build command: `next build --webpack` (or default `npm run build`).
4. Set environment variables:
   - `NEXT_PUBLIC_API_URL=https://your-fingenius-backend.onrender.com`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_...`
5. Deploy.

---

## Future Improvements

The following items represent planned enhancements for future releases:

- [ ] **Account Aggregator (AA) Integration**: Connect with RBI-regulated Account Aggregators (e.g., Setu, OneMoney) for automated bank statement synchronization.
- [ ] **Progressive Web App (PWA)**: Add web app manifest and service workers for native-like home screen installation and offline transaction queuing.
- [ ] **Multi-Currency Support**: Expand beyond INR (₹) to support USD ($), EUR (€), and GBP (£) with automatic forex rate conversions.
- [ ] **Automated ITR Generation**: Export pre-filled JSON ready for upload to the Indian Income Tax e-filing portal.

---

## Contributing

Contributions from the developer community are welcome! To contribute:

1. **Fork the Repository**: Click the `Fork` button at the top right of this repository.
2. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit Your Changes**: Follow clear, conventional commit messages:
   ```bash
   git commit -m "feat(tax): add section 80CCD2 employer NPS deduction calculation"
   ```
4. **Run Verification Checks**:
   ```bash
   # TypeScript verification
   npx tsc -p frontend/tsconfig.json --noEmit
   npx tsc -p backend/tsconfig.json --noEmit

   # Lint check
   npm run lint
   ```
5. **Push to Your Branch**:
   ```bash
   git push origin feature/amazing-feature
   ```
6. **Open a Pull Request**: Submit a Pull Request with a clear description of your changes and any relevant test steps.

---

## License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for complete details.

---

## Author

**Anurag Kumar Prajapati**  
- **GitHub**: [@Deathman2005](https://github.com/Deathman2005)  
- **Portfolio**: [portfolio-pink-phi-63.vercel.app](https://portfolio-pink-phi-63.vercel.app/)

---

<div align="center">
  <sub>Built with ❤️ for modern households seeking financial clarity and freedom.</sub>
</div>
