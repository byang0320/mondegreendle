# Mondegreendle

Mondegreendle is a lyric guessing game for Yale’s Law, Technology, and Culture course. Players listen to YouTube clips and guess the actual lyric behind a *mondegreen*, or commonly misheard phrase. Each reveal includes a **Fair Use Argument** and a **Fun Fact** for class discussion.

The app uses Next.js with TypeScript, Prisma with Neon PostgreSQL for the question bank, and the OpenAI Responses API for lyric grading. The web app is deployed on Vercel.

## How to play

1. Play or replay the selected clip and submit one guess. Each run starts with three lives and shuffles the question bank without repeats.
2. After submitting, compare the **Actual Lyric**, **Commonly Misheard As**, and **You Entered** boxes, then read the fair-use argument and fun fact.
3. An incorrect guess costs one life. The run ends when you run out of lives or finish the bank. Use **Play Again** to start over.

## Manage the question bank

Open `/admin` and sign in using the configured passcode. The sign-in page displays the four-digit Yale course-code hint. Use **New Question** to add the song, artist, YouTube URL or video ID, clip start time, optional end time, both lyrics, and the two reveal sections.

Saving opens **Question Preview** and makes the song available in new game runs. Play and replay the clip in Preview to check the timestamps and make sure the video allows embedding. Existing questions can be edited or deleted from the dashboard. A fresh database starts with an empty bank. [YouTube player errors](https://developers.google.com/youtube/iframe_api_reference#onError)

## Run locally

Use Node.js 24 and npm. If you are setting up a fresh checkout, copy [`.env.example`](.env.example) to `.env.local` and fill in the values below. Use a Neon development branch if you want local edits to stay separate from production.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Neon connection string for app requests. |
| `DATABASE_URL_UNPOOLED` | Direct connection string for Prisma migrations. `DIRECT_URL` also works as a fallback for existing manual setups. |
| `ADMIN_PASSCODE` | Any nonblank passcode. Use the four-digit course code to match the hint. |
| `ADMIN_SESSION_SECRET` | Separate signing secret of at least 32 characters. Generate one with `openssl rand -hex 32`. |
| `OPENAI_API_KEY` | Enables AI grading for guesses that need it. |
| `OPENAI_MODEL` | Optional model override. The default is `gpt-6-luna`. |

Get both database URLs for the same branch from Neon’s **Connect** dialog. With the Neon CLI, run `neon link` to select the project and branch, then `neon env pull` to populate `.env.local`. Keep `.env.local` out of Git. [Neon connection guide](https://neon.com/docs/connect/connect-from-any-app) · [Neon environment pull](https://neon.com/docs/cli/env)

```bash
npm ci
npm run db:migrate
npm run dev
```

`npm ci` generates Prisma Client through `postinstall`. `npm run db:migrate` applies pending migrations to the branch in `DATABASE_URL_UNPOOLED`. Open [the local game](http://localhost:3000) or [the local admin dashboard](http://localhost:3000/admin).

## Lyric grading

Normalized exact matches and known mishearings are checked locally. Other guesses use OpenAI, with local full-lyric matching when the key is absent or rejected. The local check ignores formatting and expands common contractions. Other service errors and timeouts let players retry with their life and attempt intact.

Model overrides must support the Responses API, Structured Outputs, and reasoning effort `none`.

## Deploy and update on Vercel

The production Neon branch already has the initial migration. For a new Vercel project, import the GitHub repository and use these settings. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build) · [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Root directory | Repository root (`./`) |
| Production branch | `main` |
| Node.js version | `24.x` |
| Install command | `npm ci` |
| Build command | Next.js preset default, which runs `npm run build` |
| Output directory | Next.js preset default with the override off |

Set `DATABASE_URL` to the production branch’s pooled URL. Set `ADMIN_PASSCODE`, `ADMIN_SESSION_SECRET`, and `OPENAI_API_KEY` in the **Production** environment. Keep the direct database URL on the machine that applies migrations. If you configure the Preview environment, give it a separate Neon branch. [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)

For future changes:

- Push or merge code to `main` to trigger a production deployment. Other branches create preview deployments by default. [Vercel Git deployments](https://vercel.com/docs/git#production-branch)
- Redeploy after editing Vercel environment variables. [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)
- Apply new Prisma migrations to the production Neon branch with `npm run db:migrate` before pushing code that requires the new schema. [Prisma migration command](https://www.prisma.io/docs/cli/v7/migrate/deploy)
- Add and edit songs through `/admin`. Question data stays in Neon across deployments.

After deploying, preview one real clip in `/admin` and play a round from the production URL. Try an exact guess and a close rewording to check both grading paths. Before sharing a public URL, set a Vercel Firewall rate limit for `POST /api/guess`, which can call the paid OpenAI API. [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)
