# GSL Nex Tech — MERN Stack (MongoDB + Render + Vercel)

This is the same product as before, rebuilt on your chosen stack:

- **Database:** MongoDB (Atlas)
- **Backend:** Node/Express + Mongoose, deployed on **Render**
- **Frontend:** static HTML/CSS/JS, deployed on **Vercel**

> **Important — this was not run against a live server in the sandbox that built it.**
> The sandbox has no internet access, so `npm install` couldn't fetch packages and there
> was no MongoDB to connect to. Every file was written and syntax-checked, and the logic
> mirrors a version that was fully tested against a working database — but you should be
> the first to run this against real MongoDB/Render/Vercel, and budget time to fix anything
> that doesn't behave as expected on the first try.

## Folder structure

```
gsl-mern/
├── backend/            → deploy this folder to Render
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── render.yaml
│   └── src/
│       ├── db.js              (MongoDB connection)
│       ├── utils.js           (JWT sign/verify)
│       ├── seed.js            (creates your admin account + sample content)
│       ├── models/            (12 Mongoose schemas)
│       ├── middleware/auth.js (requireAuth / requireAdmin)
│       └── routes/
│           ├── auth.js        (register, login, logout, me)
│           ├── public.js      (courses, internships, projects, careers, blogs,
│           │                   certificate verify, enquiries, feedback, applications)
│           ├── student.js     (dashboard, enroll)
│           └── admin.js       (full CRUD for every resource)
└── frontend/            → deploy this folder to Vercel
    ├── index.html        (public site)
    ├── portal.html        (student register/login/dashboard)
    ├── admin.html          (admin login/dashboard)
    ├── config.js          (points the frontend at your Render backend — edit this)
    ├── vercel.json
    └── gsl-logo.jpeg
```

---

## 1. Set up MongoDB Atlas

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. **Database Access** → add a database user with a username/password.
3. **Network Access** → add `0.0.0.0/0` (allow from anywhere) so Render can connect.
4. **Database → Connect → Drivers** → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
   ```
5. Add a database name to the path, e.g. `.../gsl-nex-tech?retryWrites=true...`.

## 2. Deploy the backend to Render

1. Push the `backend/` folder to a GitHub repo (or the whole `gsl-mern/` repo — Render
   lets you set the root directory).
2. On [render.com](https://render.com): **New → Web Service** → connect your repo.
   - **Root directory:** `backend` (if you pushed the whole `gsl-mern` folder)
   - **Build command:** `npm install`
   - **Start command:** `npm start`
3. Add environment variables (Render dashboard → Environment):
   | Key | Value |
   |---|---|
   | `MONGODB_URI` | your Atlas connection string from step 1 |
   | `JWT_SECRET` | a long random string (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
   | `FRONTEND_ORIGIN` | your Vercel URL once you have it, e.g. `https://gsl-nex-tech.vercel.app` (you can update this after step 3) |
4. Deploy. Once live, seed the database once via Render's shell (or run locally against
   the same `MONGODB_URI`):
   ```
   npm run seed
   ```
   This creates your admin account:
   ```
   Email:    loginsekharvalluri24@gmail.com
   Password: SEKHAR20060424
   ```
5. Confirm it's up: visit `https://your-service.onrender.com/api/health` — should return `{"ok":true,...}`.

**Note on Render's free tier:** free web services spin down after inactivity and take
~30-50 seconds to wake up on the next request. That's expected, not a bug — upgrade
the plan if you need it always warm.

## 3. Deploy the frontend to Vercel

1. Before deploying, edit `frontend/config.js` and replace the placeholder with your
   real Render URL:
   ```js
   : 'https://YOUR-RENDER-SERVICE-NAME.onrender.com'
   ```
2. Push `frontend/` to GitHub (or use the Vercel CLI: `cd frontend && vercel`).
3. On [vercel.com](https://vercel.com): **New Project** → import the repo.
   - **Root directory:** `frontend`
   - **Framework preset:** Other (it's static HTML, no build step)
4. Deploy. You'll get a URL like `https://gsl-nex-tech.vercel.app`.
5. Go back to Render and set `FRONTEND_ORIGIN` to that exact URL, then redeploy the
   backend (or it'll just pick up the env var change automatically on restart) —
   this is what allows CORS to let your frontend talk to your backend.

## 4. Test the live site

- `https://your-app.vercel.app/` — public site, courses/careers/blog should load from MongoDB
- `https://your-app.vercel.app/portal.html` — register a test student, enroll in a course
- `https://your-app.vercel.app/admin.html` — log in with the admin credentials above,
  issue that student a certificate, then verify it on the public site's certificate lookup

---

## How auth works in this version

Cross-domain cookies (Vercel frontend ↔ Render backend, different domains) are fragile,
so this version uses **Bearer tokens** instead of cookies:

- On login/register, the backend returns a signed JWT in the response body.
- The frontend stores it in `localStorage` (`gsl_token` for students, `gsl_admin_token` for admin)
  and sends it as `Authorization: Bearer <token>` on every subsequent request.
- The backend's `requireAuth`/`requireAdmin` middleware reads that header (see `src/middleware/auth.js`).

This is simpler and more reliable than cross-site cookies for a split-hosting setup like
this one. It does mean tokens live in `localStorage`, which is vulnerable to XSS — fine
for this app's scope, but worth knowing.

## Local development

You can run both pieces locally before deploying anywhere:

```bash
# backend
cd backend
cp .env.example .env
# edit .env with a real MONGODB_URI (Atlas works fine locally too)
npm install
npm run seed     # creates admin account + sample content
npm run dev       # runs on http://localhost:4000

# frontend — just open frontend/index.html directly, or serve it:
cd frontend
npx serve .        # or any static file server
```

`config.js` already points at `http://localhost:4000` when the frontend is served from
`localhost`, so local dev works without editing anything.

## What changed from the SQLite version

- Database: SQLite (`node:sqlite`) → MongoDB (Mongoose)
- IDs: integer auto-increment → MongoDB ObjectId (24-character hex strings) — the
  frontend and API both use these consistently now
- Auth: HttpOnly cookie → Bearer token in `localStorage` (required for splitting
  frontend/backend across two domains)
- Password hashing: Node's built-in `crypto.pbkdf2` → `bcryptjs` (industry standard,
  same effect)
- Software section on the public site now lists: Web Development, App Development,
  Custom Software, AI & ML Solutions, Automation, SaaS Solutions

## Still not built

- Instructor portal (mentioned in your sitemap as "future") — not built yet
- File uploads (resumes, media/gallery) — forms currently store text only
- Email notifications (e.g. on enquiry/application submission) — not wired up

Say the word on any of these and I'll build them next.
