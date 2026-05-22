import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import axios from 'axios';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 4000;

const CLIENT_ID = 'Ov23lifsVsGOGVFer4QD';
const CLIENT_SECRET = '69c7ba2c8c5b25d36d693aa28c7492090d69cd3d';
const REDIRECT_URI = `http://localhost:${PORT}/auth/github/callback`;

interface SessionData {
  access_token: string;
  user: any;
}

const sessions = new Map<string, SessionData>();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(cookieParser());
app.use(express.json());

function generateSessionId(): string {
  return crypto.randomBytes(24).toString('hex');
}

function getSession(req: express.Request): SessionData | null {
  const sid = req.cookies?.sid;
  if (!sid) return null;
  return sessions.get(sid) || null;
}

app.get('/auth/github/login', (_req, res) => {
  const url = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&scope=read:user,repo`;
  res.redirect(url);
});

app.get('/auth/github/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.status(400).send('Missing code');
  try {
    const tokenRes = await axios.post('https://github.com/login/oauth/access_token', {
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      code,
      redirect_uri: REDIRECT_URI,
    }, { headers: { Accept: 'application/json' } });
    const access_token = tokenRes.data.access_token;
    if (!access_token) return res.status(400).send('Failed to get access token');
    const userRes = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    const sid = generateSessionId();
    sessions.set(sid, { access_token, user: userRes.data });
    res.cookie('sid', sid, { httpOnly: true, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 });
    res.redirect('/');
  } catch (err: any) {
    console.error('OAuth error:', err.message);
    res.status(500).send('Authentication failed');
  }
});

app.get('/api/user', (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: 'Not authenticated' });
  res.json(session.user);
});

app.get('/api/repos', async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const reposRes = await axios.get('https://api.github.com/user/repos?affiliation=owner,collaborator&per_page=100&sort=pushed', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    const reposWithContribs = await Promise.all(
      reposRes.data.map(async (repo: any) => {
        try {
          const contribRes = await axios.get(
            `https://api.github.com/repos/${repo.full_name}/stats/contributors`,
            { headers: { Authorization: `Bearer ${session.access_token}` } }
          );
          const userContrib = contribRes.data.find((c: any) => c.author?.login === session.user.login);
          return { ...repo, contributions: userContrib?.total || 0 };
        } catch { return { ...repo, contributions: 0 }; }
      })
    );
    res.json(reposWithContribs);
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to fetch repos' });
  }
});

app.get('/api/contributions/:owner/:repo', async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: 'Not authenticated' });
  const { owner, repo } = req.params;
  try {
    const freqRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/stats/code_frequency`,
      { headers: { Authorization: `Bearer ${session.access_token}` } }
    );
    const data = (freqRes.data as [number, number, number][]).map(([week, additions, deletions]) => ({
      week, additions: Math.max(0, additions), deletions: Math.max(0, Math.abs(deletions)), commits: 0,
    }));
    res.json(data);
  } catch { res.status(500).json({ error: 'Failed to fetch contributions' }); }
});

app.get('/api/events', async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const eventsRes = await axios.get(
      'https://api.github.com/users/' + session.user.login + '/events?per_page=30',
      { headers: { Authorization: `Bearer ${session.access_token}` } }
    );
    res.json(eventsRes.data);
  } catch { res.status(500).json({ error: 'Failed to fetch events' }); }
});

// In production, serve the built frontend from client/dist
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDistPath));

// SPA fallback: serve index.html for any non-API route
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
