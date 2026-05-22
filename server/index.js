import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const CLIENT_ID = process.env.GITHUB_CLIENT_ID || 'Ov23liPlaceholderClientId';
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || 'placeholder_secret';
const REDIRECT_URI = 'http://localhost:3001/api/auth/callback';

app.get('/api/auth/github', (req, res) => {
  const url = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&scope=repo,user&redirect_uri=${REDIRECT_URI}`;
  res.redirect(url);
});

app.get('/api/auth/callback', async (req, res) => {
  const { code } = req.query;
  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code })
    });
    const data = await tokenRes.json();
    const token = data.access_token;
    if (!token) {
      return res.status(400).send('Failed to get token');
    }
    res.send(`
      <html><body><script>
        localStorage.setItem('github_token', '${token}');
        window.location.href = 'http://localhost:5173/dashboard';
      </script></body></html>
    `);
  } catch (err) {
    res.status(500).send('Auth failed');
  }
});

app.get('/api/user', async (req, res) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const r = await fetch('https://api.github.com/user', {
      headers: { Authorization: token, Accept: 'application/vnd.github.v3+json' }
    });
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed' });
  }
});

app.get('/api/contributions', async (req, res) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ error: 'No token' });

  try {
    const reposRes = await fetch('https://api.github.com/user/repos?per_page=100&sort=pushed&type=all', {
      headers: { Authorization: token, Accept: 'application/vnd.github.v3+json' }
    });
    const repos = await reposRes.json();
    
    const contributions = [];
    const monthlyData = {};
    
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toISOString().slice(0, 7);
      monthlyData[key] = 0;
    }

    const userRes = await fetch('https://api.github.com/user', {
      headers: { Authorization: token }
    });
    const userData = await userRes.json();
    const username = userData.login;

    for (const repo of repos.slice(0, 20)) {
      const owner = repo.owner.login;
      const name = repo.name;
      
      let commits = 0;
      try {
        const commitsRes = await fetch(
          `https://api.github.com/repos/${owner}/${name}/commits?author=${username}&per_page=1&page=1`,
          { headers: { Authorization: token } }
        );
        const linkHeader = commitsRes.headers.get('link');
        if (linkHeader) {
          const match = linkHeader.match(/page=(\d+)>; rel="last"/);
          if (match) commits = parseInt(match[1]);
        } else {
          const commitsData = await commitsRes.json();
          commits = Array.isArray(commitsData) ? commitsData.length : 0;
        }
      } catch (e) {}

      let prs = 0;
      try {
        const prRes = await fetch(
          `https://api.github.com/search/issues?q=repo:${owner}/${name}+type:pr+author:${username}&per_page=1`,
          { headers: { Authorization: token } }
        );
        const prData = await prRes.json();
        prs = prData.total_count || 0;
      } catch (e) {}

      let issues = 0;
      try {
        const issueRes = await fetch(
          `https://api.github.com/search/issues?q=repo:${owner}/${name}+type:issue+author:${username}&per_page=1`,
          { headers: { Authorization: token } }
        );
        const issueData = await issueRes.json();
        issues = issueData.total_count || 0;
      } catch (e) {}

      let reviews = 0;
      try {
        const reviewRes = await fetch(
          `https://api.github.com/search/issues?q=repo:${owner}/${name}+type:pr+reviewed-by:${username}&per_page=1`,
          { headers: { Authorization: token } }
        );
        const reviewData = await reviewRes.json();
        reviews = reviewData.total_count || 0;
      } catch (e) {}

      try {
        const allCommitsRes = await fetch(
          `https://api.github.com/repos/${owner}/${name}/commits?author=${username}&per_page=100`,
          { headers: { Authorization: token } }
        );
        const allCommits = await allCommitsRes.json();
        if (Array.isArray(allCommits)) {
          for (const c of allCommits) {
            const date = new Date(c.commit.author.date);
            const key = date.toISOString().slice(0, 7);
            if (monthlyData[key] !== undefined) {
              monthlyData[key]++;
            }
          }
        }
      } catch (e) {}

      contributions.push({
        repo: name,
        owner,
        commits,
        prs,
        issues,
        reviews,
        language: repo.language
      });
    }

    res.json({ repos: contributions, monthlyData });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch contributions' });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
