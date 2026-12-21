# Placement Tracker

A MERN app that helps students track job and internship applications, so deadlines and interview rounds never get lost.

## Problem
Students apply to many companies at once and lose track of deadlines, statuses and links.

## Features
- Add an application: company, role, link, deadline, status, notes
- Edit, delete, and change status quickly from the list
- Filter by status (Wishlist, Applied, Assessment, Interview, Offer, Rejected)
- Dashboard counts per status
- Overdue deadlines highlighted
- Validation and clear error messages on client and server

## Tech stack
MongoDB (Mongoose), Express.js, React (Vite), Node.js, Axios, Jest and Supertest.

## Architecture
```
placement-tracker/
  server/   config, models, controllers, routes, middleware, tests
  client/   Vite + React (components: Dashboard, ApplicationForm, ApplicationList, ApplicationCard, StatusFilter)
```
React calls `/api/applications` (Vite proxies to the Express server on port 5000). Controllers talk to the Mongoose model; a central error handler turns validation and cast errors into 400 responses.

### API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/applications | Create |
| GET | /api/applications?status=Offer | List, optional filter |
| GET | /api/applications/stats | Counts per status |
| GET | /api/applications/:id | One application |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Setup
1. Install Node.js 18+ and create a free MongoDB Atlas cluster.
2. Server:
   ```
   cd server
   npm install
   cp .env.example .env      # then put your MONGO_URI in .env
   ```
3. Client:
   ```
   cd client
   npm install
   ```

## Run
Open two terminals.
```
cd server && npm run dev     # http://localhost:5000
cd client && npm run dev     # http://localhost:5173
```

## Tests
```
cd server && npm test
```
Covers create, validation errors, filtering, update, delete, malformed ids and stats (uses an in-memory MongoDB).

## Known limitations
- No user accounts, so all applications are shared in one list.
- No pagination or search yet.
- Deadline reminders are visual only (no notifications).

## Screenshots
_Add 2 to 3 screenshots here (dashboard, add form, filtered list)._

## AI development experience (Code0)
_Fill this in honestly after you use Code0. Write one short paragraph on how it helped overall, then 3 to 5 activities. For each: the task, how Code0 helped, what you independently verified, and the outcome._

1. **Task:** ...  **How Code0 helped:** ...  **What I verified:** ...  **Outcome:** ...
2. ...
3. ...
