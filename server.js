const express = require('express');
const axios = require('axios');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = 3000;

const CLIENT_ID = 'Ov23lifsVsGOGVFer4QD';
const CLIENT_SECRET = '69c7ba2c8c5b25d36d693aa28c7492090d69cd3d';
const REDIRECT_URI = `http://localhost:${PORT}/auth/github/callback`;

app.use(express.json());
app.use(session({
  secret: 'super-secret-session-key-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 }
}));

// Serve built frontend
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// GitHub OAuth login
app.get('/auth/github/login', (req, res) => {
  const url = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&scope=read:user,repo`;
  res.redirect(url);
});

// GitHub OAuth callback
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
    req.session.access_token = access_token;
    req.session.user = userRes.data;
    res.redirect('/');
  } catch (err) {
    console.error('OAuth error:', err.message);
    res.status(500).send('Authentication failed');
  }
});

// API: get authenticated user
app.get('/api/user', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not authenticated' });
  res.json(req.session.user);
});

// API: get repos with contribution counts
app.get('/api/repos', async (req, res) => {
  if (!req.session.access_token) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const reposRes = await axios.get('https://api.github.com/user/repos?affiliation=owner,collaborator&per_page=100&sort=pushed', {
      headers: { Authorization: `Bearer ${req.session.access_token}` },
    });
    const reposWithContribs = await Promise.all(
      reposRes.data.map(async (repo) => {
        try {
          const contribRes = await axios.get(
            `https://api.github.com/repos/${repo.full_name}/stats/contributors`,
            { headers: { Authorization: `Bearer ${req.session.access_token}` } }
          );
          const userContrib = contribRes.data.find(c => c.author?.login === req.session.user?.login);
          return { ...repo, contributions: userContrib?.total || 0 };
        } catch {
          return { ...repo, contributions: 0 };
        }
      })
    );
    res.json(reposWithContribs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch repos' });
  }
});

// API: get weekly contributions for a repo
app.get('/api/contributions/:owner/:repo', async (req, res) => {
  if (!req.session.access_token) return res.status(401).json({ error: 'Not authenticated' });
  const { owner, repo } = req.params;
  try {
    const freqRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/stats/code_frequency`,
      { headers: { Authorization: `Bearer ${req.session.access_token}` } }
    );
    const data = (freqRes.data || []).map(([week, additions, deletions]) => ({
      week, additions: Math.max(0, additions), deletions: Math.max(0, Math.abs(deletions)), commits: 0,
    }));
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Failed to fetch contributions' });
  }
});

// API: get user events
app.get('/api/events', async (req, res) => {
  if (!req.session.access_token) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const eventsRes = await axios.get(
      `https://api.github.com/users/${req.session.user.login}/events?per_page=30`,
      { headers: { Authorization: `Bearer ${req.session.access_token}` } }
    );
    res.json(eventsRes.data);
  } catch {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Fallback: serve index.html for any non-API route (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

app.listen(PORT, () => console.log(`GitHub Dashboard running at http://localhost:${PORT}`));
