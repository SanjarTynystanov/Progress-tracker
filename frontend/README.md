# Progress Tracker

React frontend powered by Vite. The application connects to the Flask API at
`http://127.0.0.1:5000/api` by default.

## Run locally

```sh
npm install
npm run dev
```

To use a different API server, set `VITE_API_URL` in a `.env` file before
starting Vite. See `.env.example` for the default value.

Guests can manage tasks stored in this browser's local storage. Sign in or
register to sync tasks and view statistics from the API.
