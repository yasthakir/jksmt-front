# JK Smart Logistics frontend

Static website for Vercel. The `/api/*` serverless function proxies requests to the Render API so the admin session cookie stays first-party.

## Deploy to Vercel

1. Import the `yasthakir/jksmt-front` GitHub repository.
2. Leave the project root at the repository root; no build command or output directory is required.
3. Optionally set `BACKEND_URL` in Vercel project environment variables to override the default Render service origin, `https://jksmt-backend.onrender.com` (no `/api` suffix). This is a public URL and does not need to be stored as a Secret.
4. Deploy. The rewrite in `vercel.json` sends `/api/*` requests through `api/index.js`, which proxies them to Render.

The backend must be healthy and its environment variables configured before quote submissions or admin sign-in can work. If you add or change `BACKEND_URL`, redeploy the Vercel project so the function receives the updated value.
