# Your AI

Your AI is a meeting workspace for creating a specialist assistant, preparing an agenda, and keeping a record of decisions. The core demo runs locally without a cloud database or API keys.

## Try the app

| Version | Link | Availability |
| --- | --- | --- |
| Live demo | [Open Your AI](https://your-ai-okannaci.vercel.app/) | Public sign-up, saved agents with real text replies, and the meeting workspace. |
| Branch preview | [Open the PR #6 preview](https://your-b9kzjuyq6-okan-s-projects.vercel.app/) | Separate verification environment. Requires access through the owner's Vercel account. |

The live demo supports creating an agent, asking a question, and editing its instructions before asking again. Create an account, open **Agents**, and select your agent's name to reach **Agent playground**. The PR #6 branch release is deployed to production; its Git review is tracked in [PR #6](https://github.com/OkanNaci/your-ai/pull/6).

![Completed interview prep meeting with its agenda and saved notes](docs/demo-meeting.png)

## What you can do

- Create an account with email and password.
- Create, edit, and search agents with your own role instructions.
- Assign an agent to a meeting, set an agenda, and start, cancel, or finish the meeting.
- Save meeting notes and find past meetings by name, status, or agent.
- Open an agent by name and ask a question using its saved instructions when a text model is connected.
- Edit instructions and use the updated role on the next request. Each question is an independent exchange.
- Receive a retry message when the model is busy or its allowance is exhausted.

The current workflow uses text questions and manual meeting notes. Voice agents, automatic transcription, generated meeting summaries, and guest invitations remain future work. The code also includes an optional Stream video integration with separate service requirements.

## Run locally

You need Node.js 22 LTS or newer, npm, and Git.

```sh
git clone https://github.com/OkanNaci/your-ai.git
cd your-ai
npm ci
npm run setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and choose **Sign up**. Setup creates a local authentication secret in `.env.local` if that file does not exist, then applies the database schema. By default, the embedded PostgreSQL database lives in `.data/postgres` and persists between restarts. If you already have a `.env.local`, make sure it contains a valid `BETTER_AUTH_SECRET` and the correct `BETTER_AUTH_URL`.

For this local setup, leave `DATABASE_URL` unset in your shell and environment files. When a connection string is configured, setup applies the schema to that database. Use a separate development database for hosted schema work.

## Walk through the workspace

1. Open **Agents → New Agent**. Name it **Interview Coach** and give it this role: “Coach junior developers for JavaScript interviews. Give one concrete example with each answer.”
2. Open **Meetings → New Meeting**. Name it **Technical interview prep**, select **Interview Coach**, and add an agenda: “Practice answering a question about asynchronous JavaScript.”
3. Choose **Start meeting**, write a decision or next step under **Meeting notes**, then choose **Finish meeting**.
4. Reload the page to show that the notes were saved. Return to **Meetings** and filter by **Completed**.

In the live demo, or after connecting a model locally, open **Agents → Interview Coach** and ask “How would you explain async/await in an interview?” in **Agent playground**. Use **Agent actions → Edit** to change its instructions, then ask another question. Try a second agent with a different role to compare the responses.

## Text model setup

For local inference, start an OpenAI-compatible Chat Completions server on the same machine as the application. For example, start Ollama, run `ollama pull qwen2.5:0.5b`, and add these values to `.env.local`:

```dotenv
AGENT_TEXT_PROVIDER=local
LOCAL_AI_PORT=11434
LOCAL_AI_MODEL=qwen2.5:0.5b
```

For hosted inference, create a Cloudflare Workers AI token scoped to your account with Workers AI Read and Edit permissions. Add the following variables to the intended Vercel environment, keeping the token secret:

```dotenv
AGENT_TEXT_PROVIDER=cloudflare
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_WORKERS_AI_TOKEN=your-workers-ai-token
```

The hosted adapter uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, limits responses to 256 tokens, and times out after 30 seconds. Restart the local server or create a new hosted deployment after changing environment variables. Hosted Next.js also needs `DATABASE_URL`, `BETTER_AUTH_SECRET`, and a `BETTER_AUTH_URL` matching the deployment origin. Keep Preview and Production settings and database branches separate.

### Free-tier operation

The verified hosting setup uses Vercel Hobby, Neon Free, and Cloudflare Workers Free. Keep those plans when reproducing the demo. Workers AI provides a daily allowance of 10,000 neurons. On Workers Free, requests beyond that allowance fail until it resets at 00:00 UTC. Vercel and Neon also enforce usage limits that can pause features or database access. The application displays provider errors and has no automatic paid-provider fallback. Check the current limits before provisioning services. [Cloudflare pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [Vercel Hobby](https://vercel.com/docs/plans/hobby), [Neon plans](https://neon.com/docs/introduction/plans)

## Optional services

Set the relevant variables in `.env.local` using [`.env.example`](.env.example) as a reference. Restart the dev server after changes.

| Service | Variables | What it enables |
| --- | --- | --- |
| Local model | `AGENT_TEXT_PROVIDER=local`, `LOCAL_AI_PORT`, `LOCAL_AI_MODEL` | Text replies from a loopback Chat Completions server. |
| Cloudflare Workers AI | `AGENT_TEXT_PROVIDER=cloudflare`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_WORKERS_AI_TOKEN` | Hosted text replies using Workers Free. Requests use the account's daily allowance. |
| Stream Video | `NEXT_PUBLIC_STREAM_VIDEO_API_KEY`, `STREAM_VIDEO_SECRET_KEY` | Camera and microphone preview and an owner-only video room for active meetings. |
| Neon | `DATABASE_URL` | Hosted PostgreSQL as an alternative to the embedded database. Apply the schema with `npm run db:push` against a development database. |
| Google or GitHub | The matching `*_CLIENT_ID` and `*_CLIENT_SECRET` | Optional social sign-in. Register `<BETTER_AUTH_URL>/api/auth/callback/google` or `/api/auth/callback/github` with the provider. |

## How it fits together

- **Next.js, React, Tailwind CSS** render the dashboard, forms, and meeting views.
- **Better Auth** manages accounts and sessions.
- **tRPC and TanStack Query** connect the UI to server procedures and refresh data after edits.
- **Drizzle with PGlite or Neon** stores accounts, agents, meetings, and notes. Server procedures scope records to the signed-in account and enforce valid meeting state transitions.

An agent question goes through an authenticated tRPC procedure. The server loads the owner's saved agent instructions and sends them with the question to the configured provider. Provider credentials stay on the server. The current playground displays the latest reply, while agents and meeting notes persist in the database.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
```

To exercise the core meeting workflow in Chromium, run `npx playwright-core install chromium` and `npm run test:smoke` after installing dependencies. Alternatively, set `CHROMIUM_PATH` to an installed Chromium or Chrome executable. Run with `DATABASE_URL` and `BETTER_AUTH_URL` unset. The test creates a temporary local application and PGlite database, then saves desktop and mobile screenshots under `.next/smoke-artifacts/`.

Set `YOUR_AI_TEST_TEXT_FIXTURE=1` when running the smoke test to exercise the saved agent instructions, edits, and retry behavior with a loopback fixture. For a real local inference check, leave the fixture unset and set `YOUR_AI_SMOKE_MODEL_PORT` to the running model server's port, with `LOCAL_AI_MODEL` set to its model alias if needed.

Pull requests run `npm ci`, lint, and typecheck through GitHub Actions with Node.js 22. Browser smoke tests run separately. The fixture checks invalid questions, anonymous requests, cross-user access, provider errors, and recovery without consuming a hosted model allowance.

The PR #6 preview was checked with real Cloudflare responses for two agents and an instruction edit. Its meeting create/start/finish flow and notes after reload also passed. On December 1, 2026, the same application release was deployed to the public demo address. Production checks passed for public sign-up, agent creation, a real Turkish JavaScript explanation, and a changed response after editing the saved instructions.
