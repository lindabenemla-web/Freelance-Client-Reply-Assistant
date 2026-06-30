# Freelance Client Reply Assistant

A small internal tool that helps freelancers reply to client messages faster and more professionally.

## What it does

Paste a client message → click "Generate reply" → get:

- **Summary** of what the client actually wants
- **Follow-up questions** to clarify scope, budget, and timeline
- **Red flags** and unclear points to watch out for
- **Reply draft** you can copy and send (or tweak)
- **Suggested next step** so you know what to do after hitting send

## Why it was built

Client messages are often vague. Figuring out what someone wants, what's missing, and how to reply professionally takes mental energy — especially when you're busy. This tool offloads that thinking so you can focus on the actual work.

## How it works

- Built with **Next.js 15** (App Router) and **TypeScript**
- Uses the **Claude API** (`claude-sonnet-4-6`) to analyze messages and generate structured output
- Falls back to a **demo response** if no API key is set — so the app always works
- All AI logic is in a single API route (`app/api/analyze/route.ts`)
- The frontend is a single page (`app/page.tsx`)

## Run locally

```bash
# 1. Clone and install
git clone <repo-url>
cd freelance-reply-assistant
npm install

# 2. Add your API key (optional — app works without it in demo mode)
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# 3. Start the dev server
npm run dev
```

Open http://localhost:3000

Get an API key at https://console.anthropic.com

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Or connect your GitHub repo to vercel.com and deploy from there.

Add `ANTHROPIC_API_KEY` as an environment variable in your Vercel project settings.

## What would be built next

- **Tone selector** — formal / casual / firm, so the reply matches the client relationship
- **History** — save past messages and replies locally (localStorage or a simple DB)
- **Template library** — save your best reply snippets and reuse them
- **Multi-language support** — detect client language and reply in the same language
- **Rate estimator** — rough price suggestion based on service type and scope hints
- **Email export** — one-click to open the draft in your mail client

---

*Proof of concept — not intended for production use as-is.*
