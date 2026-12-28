# Sourav Bosu — Portfolio

Static portfolio site (HTML/CSS/JS) with a Node.js backend and MongoDB.

## Setup

1. Install dependencies:

   npm install

2. Make sure MongoDB is running. Set the connection string in the `.env` file in the project root:

   `MONGODB_URI=mongodb://127.0.0.1:27017`

   Replace the value with your MongoDB Atlas connection string if you use Atlas, then start the server with `npm start`.

3. Open the site (served by the Node server on port 3000):

   - `/` — portfolio home (contact form posts to `POST /api/contact`)
   - `/backend/hire.html` — hire/contact form (posts to `POST /api/hire`)
   - `/backend/login.html` — login (posts to `POST /api/login`, redirects to `show.html`)
   - `/backend/show.html` — admin table (reads `GET /api/contacts`)

## Deploy to Vercel

Vercel detects the Express app from the root `index.js` entry point and serves frontend files from `public/`. Add `MONGODB_URI` in the Vercel project's Environment Variables before deploying; `.env` is for local development and is not committed.

MongoDB collections used by the API:

- `contacts` — documents from the home page contact form (`name`, `email`, `number`, `address`)
- `hires` — documents from the hire form (`Name`, `Email`, `Number`, `Address`)
- `users` — login credentials (`Username`, `Password`)

Mongoose creates these collection names by pluralizing the model names. Create a user document in `users` before using the admin login.
