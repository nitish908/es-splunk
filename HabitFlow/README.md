# HabitFlow

**Build better habits. Track your progress. Transform your life.**

HabitFlow is a personal habit tracker and productivity dashboard. It runs entirely in your web browser: no account, no subscription, no internet connection and no installation needed.

![HabitFlow dashboard](assets/screenshots/dashboard-light.png)

## What's inside

| Feature | Details |
|---|---|
| Dashboard | Greeting, daily completion ring, key stats, today's habits, weekly overview, productivity score, quotes, streak badges |
| Habit management | Create, edit, delete. Categories, frequency (daily, weekdays, weekends, custom days), daily targets with units, start date, description, icon and colour |
| Calendar | Month-by-month history with perfect, partial and missed days. Click any day to review or edit it |
| Analytics | Weekly chart, monthly consistency, per-habit completion, best and least consistent habits, overall completion |
| Goals & milestones | Monthly goals (check-ins or completion rate), automatic milestones, achievement messages |
| Reports | Weekly and monthly reports with insights. Print-friendly, so you can also save them as PDF |
| Data | Automatic saving, JSON export and import, reset to sample data, start fresh |
| Extras | Light and dark themes, custom categories and colours, streak badges, mobile navigation |

## Setup (about 30 seconds)

1. Unzip the download. Keep the `HabitFlow` folder together; do not move files out of it.
2. Double-click **`index.html`**. It opens in your default browser.
3. Choose **Explore with sample data** to look around, or **Start with a clean slate** to begin your own.

That's it. Works in current Chrome, Edge, Firefox and Safari, on desktop and mobile.

> **Where is my data?** It is saved in your browser's LocalStorage, on your device only. Nothing is uploaded anywhere. Clearing your browser's site data for this page will erase it, so use **Settings & data > Export JSON** now and then to keep a backup. Data is separate per browser and per device; use export/import to move it.

## Folder contents

```
HabitFlow/
  index.html            Open this file
  css/styles.css        All styling (light, dark, responsive, print)
  js/storage.js         Data model, saving, import validation, sample data
  js/analytics.js       Streaks, rates, scores, badges, goals, reports
  js/app.js             Interface and actions
  assets/
    vendor/chart.umd.min.js   Chart.js (MIT licence), bundled so no internet is needed
    sample-data.json          Example backup file you can import
    screenshots/              Product previews
    logo.svg, favicon.svg
  README.md  USER_GUIDE.md  LICENSE.txt
```

## Customising

- **Brand colour:** edit `--accent` (and `--accent-soft`, `--accent-text`) at the top of `css/styles.css`.
- **Quotes:** edit the `QUOTES` list near the top of `js/app.js`.
- **Sample habits:** edit `sampleState()` in `js/storage.js`.
- Everything else (habits, categories, goals, name, theme) is customisable inside the app.

## Privacy & requirements

No tracking, no analytics, no API keys, no external requests, no paid services. The app makes no network connections at all.

## Troubleshooting

- **Nothing saves / warning about storage:** your browser is blocking local storage (some private/incognito modes, or strict privacy settings). Use a normal window, and export a backup.
- **Opens as plain text or looks unstyled:** make sure you opened `index.html` from inside the unzipped folder, not from within the zip file.
- **Starting over:** Settings & data > *Erase all data* or *Reset to sample data*.

See **USER_GUIDE.md** for a full walkthrough. Licence terms are in **LICENSE.txt**.
