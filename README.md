# CyberWatch
### Secure Cybersecurity Incident Tracking System

A full-stack web application for managing and tracking cybersecurity incidents. Built with security at its core — every feature was designed with a specific OWASP Top 10 category in mind. Analysts can report and track incidents while admins have full control over users, assignments, and audit logs.

---

## What It Does

CyberWatch gives a security team one place to report, manage, and investigate incidents. Think of it as a lightweight SIEM-adjacent tool — not for log ingestion, but for the human side of incident response.

- Analysts report incidents with type, severity, and description
- Admins assign incidents, update statuses, and manage users
- Every action is automatically logged with timestamp and IP address
- JWT handles authentication with proper token rotation and blacklisting

---

## Features

| Area | Feature |
|---|---|
| Auth | Register, login, logout with JWT access + refresh tokens |
| Auth | Email verification on registration — account inactive until verified |
| Auth | Refresh token blacklisting on logout |
| Incidents | Create, view, update, delete incidents |
| Incidents | Filter by status, severity, and type |
| Incidents | Assign incidents to analysts |
| Incidents | Evidence file upload per incident |
| Dashboard | Stats cards, charts by severity/status/type |
| Admin | User management — activate/deactivate accounts |
| Admin | Full audit log view with IP tracking |
| Security | Role-based access control (Admin / Analyst) |
| Security | Input sanitization against injection attacks |

---

## OWASP Top 10 Coverage

| OWASP Category | How It's Implemented |
|---|---|
| A01 — Broken Access Control | Role-based permissions on every endpoint; analysts cannot access admin routes |
| A02 — Cryptographic Failures | Passwords hashed using Django's `set_password()` |
| A03 — Injection | Input sanitization with serializer validation and SQL keyword blocklist |
| A07 — Auth Failures | JWT with refresh token rotation, blacklist-enabled logout |
| A09 — Security Logging | AuditLog middleware captures every auth and CRUD event with user + IP |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript (Vite) |
| Backend | Django + Django REST Framework |
| Database | PostgreSQL |
| Authentication | JWT (djangorestframework-simplejwt) |
| Containerization | Docker + Docker Compose |
| Charts | Recharts |
| HTTP Client | Axios |

---

## API Endpoints

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | `/api/auth/register/` | Public | Register and send verification email |
| POST | `/api/auth/login/` | Public | Login and receive JWT tokens |
| POST | `/api/auth/logout/` | Any | Blacklist refresh token |
| GET | `/api/incidents/` | Admin: all, Analyst: own | List incidents |
| POST | `/api/incidents/` | Any | Create incident |
| GET | `/api/incidents/{id}/` | Owner/Admin | Get incident details |
| PUT | `/api/incidents/{id}/` | Owner/Admin | Update incident |
| DELETE | `/api/incidents/{id}/` | Admin | Delete incident |
| GET | `/api/incidents/stats/` | Any | Get grouped stats |
| GET | `/api/users/` | Admin | List all users |
| PUT | `/api/users/{id}/` | Admin | Toggle user active status |
| GET | `/api/auditlogs/` | Admin | View all audit logs |

---

## Setup

### Option 1 — Docker (Recommended, 3 commands)

```bash
copy .env.example .env
docker compose up --build -d
docker compose exec backend python seed_data.py
```

Frontend runs at `http://localhost:5173`
Backend runs at `http://localhost:8000`

### Option 2 — Manual Setup

**PostgreSQL:**
- Create a database named `cyberwatch_db`
- Default credentials: user `postgres`, password `1234`

**Backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Linux/Mac
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python seed_data.py
python manage.py runserver
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

---

## Default Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@cyberwatch.com | Admin1234 |
| Analyst | ali@cyberwatch.com | Analyst1234 |

---

## Quick Security Tests

1. **Access Control** — Login as analyst, try hitting `/api/users/` or deleting an incident. You should get `403`.
2. **JWT Auth** — Call any protected endpoint without a token. You should get `401`.
3. **Injection Prevention** — Submit an incident with `DROP` or `--` in the description. You should get a validation error.
4. **Token Blacklist** — Logout, then try using the old refresh token. It should be rejected.
5. **Audit Log** — Perform any login/create/update/logout and check `/api/auditlogs/` — every action should be recorded.

---

## Notes

- This project was built for educational purposes as a semester project.
- Do not use default credentials in any real environment.
- Copy `backend/.env.example` to `.env` and fill in real values before deploying.
