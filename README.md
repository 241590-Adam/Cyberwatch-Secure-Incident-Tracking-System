# CyberWatch – Secure Incident Tracking System

OWASP-compliant incident management system for cybersecurity teams.

## What is this project?

A complete web application where security analysts can report and track cyber incidents (phishing, malware, DDoS, unauthorized access). Admins can manage users and view audit logs.

## Tech Stack

| Category | Technologies |
|----------|--------------|
| Frontend | React, TypeScript, Vite |
| Backend | Django, Django REST Framework |
| Database | PostgreSQL |
| Authentication | JWT (SimpleJWT) |
| Security | OWASP Top 10 compliant |
| Deployment | Docker, Docker Compose |

## Key Security Features (OWASP Compliant)

- **A01 (Broken Access Control)**: Role-based permissions (Admin/Analyst)
- **A02 (Cryptographic Failures)**: PBKDF2 password hashing
- **A03 (Injection)**: Input sanitization, SQL keyword blocklist
- **A07 (Authentication)**: JWT with refresh token blacklisting
- **A09 (Security Logging)**: Automatic audit logging with IP tracking

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Python 3.8+
- Node.js 16+

### Run with Docker
```bash
docker compose up --build -d
Default Accounts
Role	Email	Password
Admin	admin@cyberwatch.com	Admin1234
Analyst	ali@cyberwatch.com	Analyst1234
Author
Muhammad Zain Tanveer
