# Sunrise Day Planner

A gentle daily planner made for days with ADHD, low mood and worry.

**Open it:** https://spiderlilyismissing.github.io/day-planner/

- Today: wake time you can change, timed morning routine, one-step-at-a-time card, tasks you can split into tiny steps, habits with streaks, sleep and water, a rewards garden
- Tidy: cleaning jobs by day and a weekly chart
- Feelings: mood, check-ins, worry box, calming tools
- Health: medication checklist and period tracker
- Diary with prompts and three good things
- Stats: donut, goal rings, week chart, budget and a Sunday look-back
- Reminders, PIN lock, light and dark themes, backup and restore

Everything is saved on your own device. No accounts, ads or trackers.

## Install
- Android (Chrome): open the link, menu ⋮ → Install app
- iPhone (Safari): Share → Add to Home Screen
- Laptop (Chrome/Edge): install icon in the address bar

## Sync between phone and laptop
Sunrise uses the same Firebase project as the Exs app, so you sign in with the same email and password.

One-time setup: in the [Firebase console](https://console.firebase.google.com) open the **exs-app** project, then **Firestore Database → Rules**. Paste the block from `firestore.rules.sunrise` on a new line just above `// Private space: only you can see it`, then tap **Publish**.

Then in the app: **Profile → Sync your phone and laptop → Sign in and sync**, on each device.

The app always saves on the device first, so it opens instantly and works offline. Changes sync in the background, and only what changed since last time is downloaded.
