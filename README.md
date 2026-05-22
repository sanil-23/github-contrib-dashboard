# GitHub Contribution Dashboard

## Setup

1. Copy `.env.example` to `.env` and fill in your GitHub OAuth credentials:

```bash
cp .env.example .env
```

2. Create a GitHub OAuth App:
   - Go to GitHub Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL: `http://localhost:5173`
   - Authorization callback URL: `http://localhost:3001/auth/github/callback`

3. Install dependencies:

```bash
npm install
cd server && npm install && cd ..
```

4. Start both servers:

```bash
# Terminal 1: Backend
node server/index.js

# Terminal 2: Frontend
npm run dev
```

Or use the combined start:

```bash
npm run dev:all
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GITHUB_CLIENT_ID` | GitHub OAuth App client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App client secret |
| `SESSION_SECRET` | Session encryption secret (auto-generated if empty) |
| `PORT` | Backend server port (default: 3001) |

## Usage

1. Open `http://localhost:5173`
2. Click "Login with GitHub"
3. Authorize the app
4. View your contribution dashboard
