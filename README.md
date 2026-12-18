Mondegreendle is a lyric guessing game built with [Next.js](https://nextjs.org).

## Database setup

1. Link the checkout to your Neon project and branch with `neon init --services postgres` on first setup, or `neon link` when `neon.ts` already exists. Run `neon deploy` to apply the configuration and pull the branch’s connection strings. [Neon configuration](https://neon.com/docs/reference/neon-ts)
2. The app uses the pooled `DATABASE_URL` for requests. Prisma migrations use the direct `DATABASE_URL_UNPOOLED`, with `DIRECT_URL` supported for existing manual setups. To configure these manually, use the Neon **Connect** dialog and keep the TLS options in both URLs. See `.env.example` for the other settings. [Neon connection guide](https://neon.com/docs/connect/connect-from-any-app)
3. From the repository root, install dependencies and apply the initial migration.

```bash
npm ci
npm run db:migrate
npm run dev
```

The migration creates the question table with zero entries. Prisma Client is generated during dependency installation. Open [the local game](http://localhost:3000) or [the local admin dashboard](http://localhost:3000/admin).

## Lyric grading

Create `.env.local` using `.env.example` as a template. Set `OPENAI_API_KEY` to your API key and restart the development server. `OPENAI_MODEL` is optional and defaults to `gpt-6-luna`. Overrides must support the Responses API, Structured Outputs, and reasoning effort `none`.

For Vercel, add the same values as server-side environment variables. Keep the API key in `.env.local` or the deployment environment.

Normalized exact matches and known mishearings are checked locally. Other guesses use OpenAI, with local full-lyric matching when the key is absent or rejected. The local check ignores formatting and expands common contractions. Other service errors and timeouts let players retry with their life and attempt intact.

## Admin dashboard

Set `ADMIN_PASSCODE` and `ADMIN_SESSION_SECRET` in `.env.local`. `ADMIN_PASSCODE` accepts any nonblank value in development and production. The sign-in form displays the four-digit Yale course-code hint in both environments. Generate the separate session secret with `openssl rand -hex 32`. Restart the dev server after changing either value. Sessions expire after eight hours.

Save a question to make it playable in new game runs. The dashboard’s **Preview** link shows the saved clip and answer reveal.

## Deploy on Vercel

1. Apply migrations to the Neon branch that will serve production. Run `npm run db:migrate` with that branch’s direct connection string as `DATABASE_URL_UNPOOLED`. If you used the production branch in the setup above, the initial migration is already applied. [Prisma migration command](https://www.prisma.io/docs/cli/v7/migrate/deploy)
2. Push the repository to GitHub and import it into Vercel. Use the default Next.js build settings. Add the pooled production `DATABASE_URL`, `ADMIN_PASSCODE`, `ADMIN_SESSION_SECRET`, and `OPENAI_API_KEY` as server-side environment variables for **Production**. Add `OPENAI_MODEL` if you want to override the default. The direct URL is needed on the machine running migrations. [Vercel environment variables](https://vercel.com/docs/environment-variables)
3. Deploy and open `/admin` on the deployed site to start adding questions. If you add a database to a Vercel Preview environment, use a separate Neon branch and apply migrations there too.

Apply any future Prisma migrations before deploying code that depends on them. A normal deployment generates the client and builds the app. Question data stays in Neon across deployments.

Before sharing the public link, add a Vercel Firewall rate limit for `POST /api/guess`, the endpoint that can call the paid OpenAI API. Choose a per-IP limit that leaves room for players sharing a campus network. [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

## First deployment check

1. Open `/admin` on Vercel and sign in with the production passcode. The bank starts empty.
2. Save a real question, then play and replay its clip in **Preview**. Test the timestamps there, since YouTube playback can depend on the recording and embedding permissions. [YouTube player errors](https://developers.google.com/youtube/iframe_api_reference#onError)
3. Open `/` in a private window. Try an exact guess and a close rewording to check both grading paths. Confirm the reveal and restart work, and that `/admin` prompts you to sign in.
