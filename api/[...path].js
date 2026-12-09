'use strict';

module.exports = async function proxyApi(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  let backend;
  try {
    backend = new URL(process.env.BACKEND_URL);
  } catch (error) {
    res.status(500).json({ error: 'The backend URL is not configured.' });
    return;
  }
  if (backend.protocol !== 'https:' && process.env.NODE_ENV !== 'development') {
    res.status(500).json({ error: 'The backend URL must use HTTPS.' });
    return;
  }

  let target;
  try {
    target = new URL(req.url, backend.origin);
  } catch (error) {
    res.status(400).json({ error: 'The API request URL is invalid.' });
    return;
  }
  if (target.origin !== backend.origin || !target.pathname.startsWith('/api/')) {
    res.status(400).json({ error: 'The API request path is invalid.' });
    return;
  }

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

    response.headers.forEach(function (value, name) {
      if (!['connection', 'content-length', 'set-cookie', 'transfer-encoding'].includes(name)) {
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
