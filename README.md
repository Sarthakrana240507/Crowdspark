# Crowdspark

A full-stack crowdfunding platform. React (Vite) frontend + Express/MongoDB backend, with
real-time donation updates via Socket.IO and a mock payment flow.

## Project structure

```
Crowdspark-main/
├── client/   # React + Vite + Tailwind frontend
└── server/   # Express + MongoDB (Mongoose) backend
```

## Prerequisites

- Node.js 18+
- A MongoDB instance — either:
  - a local `mongod` running on `mongodb://127.0.0.1:27017`, or
  - a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (recommended if you don't
    want to install MongoDB locally)

## 1. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/crowdspark   # or your Atlas connection string
JWT_SECRET=some_long_random_string
PORT=5001
CLIENT_URL=http://localhost:5173
```

Run it:

```bash
npm run dev      # nodemon, auto-restarts on changes
# or
npm start        # plain node
```

The API listens on `http://localhost:5001` and exposes routes under `/api/*`.

### Create an admin user

There's a helper script that creates an admin account directly in the database
(`admin@gmail.com` / `admin1234`). Update the connection string inside the script if you're
not using the default local Mongo URI, then run:

```bash
node tools/createAdmin.js
```

## 2. Frontend setup

```bash
cd client
npm install
npm run dev
```

Vite serves the app on `http://localhost:5173` and proxies `/api` requests to
`http://localhost:5001` in development (see `vite.config.js`).

For a production build:

```bash
npm run build
```

If you deploy the API somewhere other than `http://localhost:5001`, set `VITE_API_URL`
in a `client/.env` file, e.g.:

```
VITE_API_URL=https://your-api-domain.com/api
```

## How the app fits together

- **Auth** — JWT-based. Tokens are stored in `localStorage` and attached automatically to
  every API request via an axios interceptor (`client/src/services/api.js`).
- **Roles** — `owner` (creates campaigns), `backer` (donates), `admin` (moderates
  campaigns/users and views analytics). Both the UI routes and the API enforce these roles.
- **Campaigns** — created as `pending`, and only visible on the public Explore page once an
  admin approves them.
- **Donations** — go through a mock payment page (no real payment provider is wired up);
  once "paid," the donation is recorded and the campaign's raised amount is updated in
  real time for anyone viewing that campaign, via Socket.IO.

## Fixes made to get this fully working

This project had a number of bugs that would have prevented it from working correctly or
would have caused it to break in production. These have been fixed:

**Backend**
- Removed deprecated Mongoose connection options that caused console warnings.
- Made the CORS-allowed origin configurable via `CLIENT_URL` instead of hard-coding
  `localhost:5173`.
- `PATCH /api/admin/campaigns/:id/approve` only set `isApproved` and not the `status` field,
  leaving campaign data inconsistent (`status` stuck at `"pending"` even after approval).
- There was no way to reject a campaign — added `PATCH /api/admin/campaigns/:id/reject`.
- Any authenticated user (including backers) could create a campaign — the UI only showed
  the "Create Campaign" link to owners, but the API didn't enforce it. Added a role check
  (`owner`/`admin` only) to `POST /api/campaigns`.
- `getDonationsByUser` didn't return each donation's `_id`, which the frontend needed for
  list keys.
- Added a missing `start` script to `server/package.json`.
- Added `.env.example` and `.gitignore` for the server (there was no environment
  configuration at all — the app couldn't run without a `MONGO_URI`/`JWT_SECRET`).

**Frontend**
- Two different, hard-coded axios instances pointed at `http://localhost:5001` directly.
  This works only in development thanks to the Vite proxy, but breaks in any production
  build. Consolidated everything into one configurable axios instance
  (`client/src/services/api.js`) that reads `VITE_API_URL`, with a request interceptor that
  automatically attaches the JWT — removing a lot of repeated, error-prone manual header
  code across pages.
- `CampaignDetail` → `MockPaymentPage` navigation didn't pass the campaign title, so the
  payment page always showed a blank campaign name.
- `BackerDashboard`/`OwnerDashboard` would crash if `localStorage` had no logged-in user or
  corrupted JSON; added guards.
- The `/create` route was reachable by any logged-in user, not just `owner`s, contradicting
  what the nav bar implied. Restricted it to `owner`/`admin`.
- Removed two dead/broken files (`DashboardSelector.jsx`, `AdminPanel.jsx`) that imported
  page components from the wrong folder and weren't referenced anywhere.
- `CampaignModeration` now also supports rejecting a campaign, and shows "Rejected" as a
  distinct status instead of just "Pending".
- Hard-coded `localhost:5001` Socket.IO URL is now derived from `VITE_API_URL`.

## Known limitations / things you may still want to address

- Payments are entirely mocked — there's no real payment gateway integration.
- No email verification or password reset flow.
- No automated tests.
- `middleware/auth.js` and `middleware/authMiddleware.js` (plus `userRoutes.js`'s
  `/admin/users` and `adminRoutes.js`'s `/users`) are functionally duplicated. Both work, but
  consolidating them would reduce maintenance overhead.
