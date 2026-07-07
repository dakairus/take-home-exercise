# Orders Dashboard

A small React orders dashboard built for Farmland candidate test. It fetches paginated orders from a flaky mock API, lets you drill into order details (including customer info), and handles loading, error, and empty states defensively.

## Running locally

You need two terminals:

```bash
# Terminal 1 — mock API (port 4000)
cd mock-api
npm install
npm start
```

```bash
# Terminal 2 — frontend (port 5173)
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Vite dev server proxies `/api` requests to the mock API, but eventually in a real-world or production scenario this can change accordingly to the requirements.

```bash
npm test      # run normalization tests
npm run build # production build
```

## Approach to the flaky API

Through testing and usage, I noticed several real-world failure modes in the mock API, some by reading the server.js code and others implementing the endpoints on the front end side while writing the API client. I wrote the possible failure handling code, normalisation routine and handled them in layers:

| Behavior | What I noticed | How it's handled |
|----------|----------------|------------------|
| **Transient 500s** | ~12% of requests fail randomly | `fetchJson` retries with exponential backoff (up to 4 attempts) |
| **Rate limiting (429)** | More than 6 requests per 10s returns 429 | Longer backoff on 429; UI shows the error message with a manual retry button |
| **Slow responses** | ~15% take 800ms–3.5s | Loading spinners; no timeout that would falsely error on slow-but-successful responses |
| **Dual pagination shapes** | Even pages return `{ items, meta }`, odd pages return `{ data, page, total }` | Normalized in `src/api/normalize.js` so components always receive the same shape |
| **Inconsistent customers** | Some use `name`, others `firstName`/`lastName`; some lack email | `normalizeCustomer()` builds a consistent `{ id, name, email }` object |
| **Stale order data** | ~10% of order detail responses omit `total` | Flagged as `isStale` with a banner; UI shows "—" instead of breaking |

API quirks are normalized in one place (`src/api/normalize.js`) rather than leaking into components. Retry logic lives in `src/api/client.js`. State is managed with React Context + `useReducer` in `src/context/OrdersContext.jsx`. Eventually this can be managed with a data store like Redux (I'm not a big fan of it) or other store libraries from the shelf.

## Trade-offs (time box)

- **No React Router** — list/detail navigation uses simple view state in context. Fine for two screens; would add routing with more views.
- **Customer fetch failure is non-fatal** — order detail still renders if the customer call fails; a warning and retry link are shown instead of blocking the whole page.
- **Minimal styling** — Tailwind utility classes for a clean but not fancy UI, per the brief.
- **Two tests, not a suite** — focused on normalization logic where the API inconsistency actually lives.

## With more time

- Add React Router for shareable order URLs and browser back/forward support.
- Request deduplication / caching to reduce rate-limit hits when paginating quickly.
- Integration tests with MSW to simulate flaky API scenarios end-to-end.
- Optimistic UI or stale-while-revalidate for list refreshes.

## AI usage

I used Cursor for this project scaffolding (Vite + Tailwind setup), boilerplate component structure, and drafting the README. Error-handling strategy, normalization logic, retry backoff tuning, and UX decisions (non-fatal customer errors, stale data banner) were written with AI assistance and reviewed manually.
