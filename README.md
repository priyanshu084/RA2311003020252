# Campus Notifications Microservice

Frontend evaluation submission for Affordmed Campus Hiring.

---

## Repository Structure

```
<roll-number>/
├── logging_middleware/           ← Shared logging package (posts to test server)
│   ├── index.ts
│   ├── package.json
│   └── README.md
│
├── notification_app_fe/          ← Next.js 14 + Material UI frontend
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx              ← All Notifications
│   │   └── priority/page.tsx    ← Priority Inbox
│   ├── components/
│   ├── lib/
│   │   ├── auth.ts
│   │   └── notifications.ts
│   ├── logging_middleware/       ← Local copy of shared logger
│   └── .env.local.example
│
├── notification_app_be/          ← (placeholder for backend)
│
├── notification_system_design.md
├── stage1_priority_inbox.js
└── .gitignore
```

---

## Quick Start

### 1. Register & Authenticate
```bash
# Register (once only)
curl -X POST http://20.207.122.201/evaluation-service/register \
  -H "Content-Type: application/json" \
  -d '{"email":"...","name":"...","mobileNo":"...","githubUsername":"...","rollNo":"...","accessCode":"..."}'

# Get Bearer Token
curl -X POST http://20.207.122.201/evaluation-service/auth \
  -H "Content-Type: application/json" \
  -d '{"email":"...","clientID":"...","clientSecret":"...",...}'
```

### 2. Set Token
```bash
cp notification_app_fe/.env.local.example notification_app_fe/.env.local
# Edit .env.local → paste your access_token as NEXT_PUBLIC_BEARER_TOKEN
```

### 3. Run Frontend
```bash
cd notification_app_fe
npm install
npm run dev
# → http://localhost:3000
```

### 4. Run Stage 1 Script
```bash
BEARER_TOKEN=your_token node stage1_priority_inbox.js
```
