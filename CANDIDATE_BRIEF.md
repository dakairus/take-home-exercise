# Take-Home Exercise: Orders Dashboard

**Time expectation:** 2–4 hours. We're evaluating your approach and judgment, not how much you can grind out — please don't spend more than 4 hours on this.

## The task

Build a small orders dashboard that:

1. Fetches and displays a **paginated list of orders** from the provided API (`GET /api/orders`).
2. Lets the user **click into an order** to see its detail (`GET /api/orders/:id`), including the associated customer's name (`GET /api/customers/:id`).
3. Handles **loading, error, and empty states** gracefully — this API is deliberately unreliable, on purpose. Treat it like a real third-party API you don't control.

You can use React (our stack), or another framework if you're more comfortable — we care about your approach more than tool choice. Styling can be minimal; this isn't a design test.

## What you're working with

We've provided a small mock API (`mock-api/`) that behaves like a real backend with real-world rough edges. We won't tell you exactly what's flaky about it — figuring that out and handling it defensively is part of the exercise. As a hint: think about the kinds of things that go wrong with APIs in production (slow responses, transient errors, inconsistent response shapes, rate limits, stale or incomplete data).

### Running the API

```bash
cd mock-api
npm install
npm start
```

It'll run on `http://localhost:4000`. Endpoints:

- `GET /api/orders?page=1&limit=10`
- `GET /api/orders/:id`
- `GET /api/customers/:id`

## What we're looking for

- **Resilience** — does your app stay usable when requests fail, are slow, or return unexpected shapes?
- **Data handling** — do you normalize inconsistent API responses in one place, or does the messiness leak into your components?
- **UX under uncertainty** — loading states, retry behavior, error messaging. What does a user see when something goes wrong?
- **Code structure** — is it something a teammate could pick up and extend?
- **Communication** — see below.

We are **not** grading on:
- Visual design polish
- Exhaustive test coverage (a couple of meaningful tests are welcome, but this isn't a testing exercise)
- Handling every conceivable edge case perfectly

## Using AI tools

You're welcome to use Claude, Copilot, or similar tools — we use them ourselves. Please just note in your README where they materially helped (e.g., "used Copilot for boilerplate fetch hooks, wrote error-handling logic myself"). We're interested in how you work with AI, not whether you avoided it.

## What to submit

1. Your code (a GitHub repo link or zip).
2. A short **README** (a few paragraphs is plenty) covering:
   - How you approached the flaky parts of the API — what did you notice, and how did you handle it?
   - Any trade-offs you made given the time box.
   - What you'd do differently or add with more time.

## Questions

If anything about the brief is ambiguous, make a reasonable call and note your assumption in the README — that's a normal part of real project work, and we'd rather see your judgment than a clarifying-question back-and-forth.

Good luck — and thanks for the time you're putting into this.
