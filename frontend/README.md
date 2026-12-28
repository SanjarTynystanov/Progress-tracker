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
register to sync tasks and view statistics from the API. Tasks support a
today/week/month horizon, repeat schedules, and date-based completion history.
The task API exposes that history as `completedDates` (`YYYY-MM-DD` values),
while retaining the current-day `completed` flag for older clients. Statistics
keep three measures distinct: the hero shows completions scheduled for today;
the statistics period cards and streaks describe the selected horizon; and
“Completed all time” counts every logged task or habit completion across all
dates, independent of the selected horizon and list filter. Completed one-time
tasks stay completed until explicitly unchecked; they move from the active
“All” list to “Completed”. Unchecking restores the task and removes its
completion record.

Local browser reminders show an in-app banner with an option to mark the item
complete; browser notifications are sent too when permission is granted. Presets
are 5, 15, and 30 minutes, or 1, 2, and 4 hours before the scheduled time. Keep
the app open for reminders.
