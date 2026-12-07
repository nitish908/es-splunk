# HabitFlow User Guide

Welcome! This guide walks you through everything in HabitFlow. No technical knowledge needed.

## 1. Getting started

Open `index.html`. On your first visit you'll be asked for your name and whether to start with **sample data** (7 example habits and 90 days of history, perfect for exploring) or a **clean slate**. You can switch any time under **Settings & data**.

The left sidebar moves between screens. On a phone, tap the **menu icon** (top left) to open it.

## 2. Dashboard

- **Greeting card:** today's date, an encouraging message and a ring showing today's completion.
- **Stat cards:** active habits, completed today, longest current streak, weekly completion rate.
- **Today's habits:** tap the circle to complete a habit; tap again to undo. Habits with a numeric target (e.g. 3 litres) have **- / +** buttons so you can log progress step by step; the circle completes automatically at the target. Each row shows the current streak and this week's progress.
- **Weekly overview:** a Monday-to-Sunday grid. Click a square to mark or unmark that day. Use the arrows to look at other weeks.
- **Productivity score:** 0-100, made of 50% today, 30% last 7 days and 20% last 30 days.
- **Streak badges:** unlock Spark (3 days), Week Warrior (7), Two-Week Titan (14), Monthly Master (30), Iron Will (60) and Centurion (100).

A streak counts consecutive *scheduled* days you completed a habit. A habit that isn't scheduled on a day (e.g. weekends-off) never breaks your streak, and today stays "open" until the day ends.

## 3. Managing habits

Go to **Habits**, or press **New habit** anywhere.

| Field | What it does |
|---|---|
| Name | Must be unique (not case-sensitive) |
| Description | Optional note on why it matters |
| Category | Pick one, or choose *+ New category...* to make one on the spot |
| Start date | Days before this date are ignored in statistics |
| Frequency | Every day, weekdays, weekends, or custom days |
| Daily target + unit | `1` for a simple yes/no habit; `20 pages` or `3 litres` for counted habits |
| Icon and colour | Choose from the picker, or any custom colour |

Use **Edit** to change anything later and **Delete** to remove a habit (you'll be asked to confirm; its history is removed too). Use the search box and category filter to find habits.

## 4. Calendar

Browse months with the arrows. Green days: everything done. Amber: partly done. Red: nothing done. The top shows the month's completion, perfect days, partial days and missed days. **Click any day** to see its habits and fix or add check-ins, which is handy if you forgot to log something. Future days are read-only.

## 5. Analytics

See your overall completion, this week's daily chart, a monthly consistency line (use the arrows to go back in time), each habit's 30-day rate, and rankings of your best and least consistent habits.

## 6. Goals & milestones

Press **New goal**. Choose what it applies to (all habits or one), the month, and what to measure:

- **Completed check-ins**, such as "Exercise 12 times" (target 12).
- **Completion rate (%)**, such as "Stay 85% consistent".

Each goal shows a progress ring and a motivational message. Add **milestones** (a name plus a value, e.g. "Halfway: 6"). They tick off automatically as you progress, and you'll see a celebration message when you reach a milestone, earn a badge or achieve a goal.

## 7. Reports

Choose **Weekly** or **Monthly**, navigate to any period, and read your completion rate, comparison with the previous period, per-habit results and automatic insights. Press **Print / save as PDF**. The report prints cleanly in black and white or colour; in the print dialog, choose "Save as PDF" as the destination to keep a copy.

## 8. Settings & data

- **Name and theme:** change your greeting name; switch **Light/Dark** (also the moon/sun button at the top).
- **Categories:** rename, recolour, add or delete. A category in use by a habit can't be deleted until those habits are moved.
- **Export backup:** downloads `habitflow-backup-DATE.json`. Keep copies somewhere safe.
- **Import backup:** choose a HabitFlow JSON file; after you confirm, it **replaces** your current data. Invalid files are rejected without changing anything. A ready-made example, `assets/sample-data.json`, is included.
- **Reset to sample data:** replaces everything with the demo data (confirmation required).
- **Erase all data:** removes everything for a fresh start (confirmation required).

## 9. Tips for lasting habits

1. Start with 2-3 habits, not 10.
2. Make the target small enough that you can hit it on your worst day.
3. Check in at the same time every day, for example with your morning coffee.
4. If you miss a day, simply carry on. One miss is data, not failure.
5. Review your weekly report each Sunday and adjust one thing.

## FAQ

**Do I need internet or an account?** No.
**Can I use it on my phone?** Yes. Open `index.html` on the device, or copy the folder there. Data stays on that device.
**How do I move to a new computer?** Export on the old one, copy the file across, Import on the new one.
**My streak looks wrong.** Check the habit's frequency and start date: unscheduled days are skipped, and days before the start date aren't counted.
