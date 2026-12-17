Mondegreendle is a lyric guessing game built with [Next.js](https://nextjs.org).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Lyric grading

Create `.env.local` using `.env.example` as a template. Set `OPENAI_API_KEY` to your API key and restart the development server. `OPENAI_MODEL` is optional and defaults to `gpt-6-luna`. Overrides must support the Responses API, Structured Outputs, and reasoning effort `none`.

For Vercel, add the same values as server-side environment variables. Keep the API key in `.env.local` or the deployment environment.

Normalized exact matches and known mishearings work without a key. Other guesses use OpenAI. If OpenAI rejects the key, the game checks the full lyric using local text matching that ignores formatting and expands common contractions. Other service errors and timeouts let players retry with their life and attempt intact.

## Admin dashboard

Set `ADMIN_PASSCODE` to a passcode you choose and `ADMIN_SESSION_SECRET` to a random secret of at least 32 characters in `.env.local`. You can generate a session secret with `openssl rand -hex 32`. Restart the dev server and visit `/admin` to sign in. Sessions expire after eight hours.

Save a question to make it playable in new game runs. The dashboard’s **Preview** link shows the saved clip and answer reveal.

The first edit copies the bundled sample questions to `.mondegreendle/questions.json`, which Git ignores. Set `QUESTION_BANK_PATH` if you need another writable path for a local Node.js instance. Keep a copy of the JSON file if you want to preserve your edits outside this checkout.

The local JSON store is intended for one Node.js instance. Durable question edits on Vercel require a persistent storage service. [Vercel file system support](https://vercel.com/docs/functions/runtimes#file-system-support)

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
