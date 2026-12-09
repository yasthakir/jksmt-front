'use strict';

module.exports = async function proxyApi(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  let backend;
  try {
    backend = new URL(process.env.BACKEND_URL || 'https://jksmt-backend.onrender.com');
  } catch (error) {
    res.status(500).json({ error: 'The backend URL is invalid.' });
    return;
  }
  if (backend.protocol !== 'https:' && process.env.NODE_ENV !== 'development') {
    res.status(500).json({ error: 'The backend URL must use HTTPS.' });
    return;
  }

  const requestUrl = new URL(req.url, 'https://vercel.local');
  const proxyPath = requestUrl.searchParams.get('__proxy_path');
  const apiPaths = new Set([
    'auth/login',
    'auth/logout',
    'auth/me',
    'quotes',
    'admin/quotes'
  ]);
  if (!proxyPath || !apiPaths.has(proxyPath.replace(/^\/+/, ''))) {
    res.status(404).json({ error: 'API endpoint not found.' });
    return;
  }

  const target = new URL('/api/' + proxyPath.replace(/^\/+/, ''), backend.origin);
  requestUrl.searchParams.delete('__proxy_path');
  target.search = requestUrl.searchParams.toString();

  const headers = new Headers();
  ['accept', 'content-type', 'cookie', 'user-agent', 'x-forwarded-for'].forEach(function (name) {
    const value = req.headers[name];
    if (typeof value === 'string') headers.set(name, value);
  });

  try {
    const response = await fetch(target, {
      method: req.method,
      headers: headers,
      body: req.method === 'POST' ? req : undefined,
      duplex: req.method === 'POST' ? 'half' : undefined,
      redirect: 'manual'
    });

    if (response.status === 204) {
      res.statusCode = 204;
      res.end();
      return;
    }
    if (!(response.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
      res.status(502).json({ error: 'The backend returned an unexpected response. Check the Render service.' });
      return;
    }

    response.headers.forEach(function (value, name) {
      if (!['connection', 'content-encoding', 'content-length', 'set-cookie', 'transfer-encoding'].includes(name)) {
        res.setHeader(name, value);
      }
    });
    const cookies = typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : response.headers.get('set-cookie');
    if (cookies && cookies.length) res.setHeader('set-cookie', cookies);

    res.statusCode = response.status;
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error('Backend proxy request failed:', error.message);
    res.status(502).json({ error: 'The backend is temporarily unavailable. Please try again.' });
  }
};

module.exports.config = {
  api: {
    bodyParser: false
  }
};
