# JK Smart Logistics frontend

Static website for Vercel. The `/api/*` serverless function proxies requests to the Render API so the admin session cookie stays first-party.

## Deploy to Vercel

1. Import the `yasthakir/jksmt-front` GitHub repository.
2. Leave the project root at the repository root; no build command or output directory is required.
3. Add `BACKEND_URL` in the Vercel project environment variables. Set it to the Render service origin, `https://jksmt-backend.onrender.com` (no `/api` suffix).
4. Deploy. The rewrite in `vercel.json` sends `/api/*` requests through `api/index.js`, which proxies them to Render.

If you add or change `BACKEND_URL`, redeploy the Vercel project so the function receives the updated value. The backend must be healthy and its environment variables configured before quote submissions or admin sign-in can work.
