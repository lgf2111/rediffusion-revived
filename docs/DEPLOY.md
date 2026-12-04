# Deploy

The app is a standard Next.js app. The public URL judges open should be the demo at `/`.

## Vercel (recommended, free)
1. Push the repo to GitHub (public).
2. On vercel.com: New Project → import the repo. Framework auto-detects Next.js.
3. Add env var **`GEMINI_API_KEY`** (Project → Settings → Environment Variables). Use your own key; never commit it.
4. Deploy. Share the `/` URL in the Devpost "working app URL" field.

```bash
# or from the CLI
npm i -g vercel
vercel            # first deploy (set GEMINI_API_KEY when prompted / in dashboard)
vercel --prod     # promote to production
```

## Notes / known limits
- The store (`src/lib/store/store.ts`) is **in-memory**, so pairings/check-ins reset on redeploy and may differ per serverless instance. Fine for the demo (seeded `demo` pairing always exists). For production, swap the store for Vercel KV / Supabase behind the same functions.
- Without `GEMINI_API_KEY` set, broadcasts fall back to the built-in mock, so the app still runs (useful if a key isn't configured in a given environment).
- No login is required; demo mode works immediately.

## Re-deploy after an update
`git push` (Vercel auto-builds) or `vercel --prod`. Then refresh the deliverable docs (SUBMISSION.md URLs) if anything changed.
