# Posting on a schedule without you

YouTube publishes a video by itself at a time you set. So "automatic posting" really means: get each finished
video into YouTube with its publish time already set. After that, nobody needs to be online.

## Option A: weekly batch scheduling (recommended, works today)
1. Claude renders the week's videos from `content_calendar_30_days.csv` (about 4-5 videos).
2. You open YouTube Studio -> Create -> Upload videos. You can add many files at once.
3. For each one, paste the title and description, choose **Schedule**, and set the date and time from the calendar.
4. Done in about 10-15 minutes a week. YouTube then posts on time with no one logged in.

Why this is the safest: nothing can break overnight, no secret keys are stored anywhere, and you keep control of
what goes live.

## Option B: fully automatic upload through the YouTube API
A script uploads each video as private with `status.publishAt` set to the scheduled time, so YouTube makes it public
on time. What it needs:
- A Google Cloud project with the **YouTube Data API v3** enabled, and an OAuth client (you create this, because it
  must be under your Google account).
- A one-time sign-in where **you** approve access to your channel. This produces a refresh token. Never paste it
  in chat; store it as a secret in the place that runs the script.
- A runner that renders and uploads on a timer (for example a scheduled GitHub Action or a scheduled Claude task).

Known risks to check before you build this:
- **Private-lock rule.** YouTube's documentation has said that videos uploaded by API projects created after
  28 July 2020 stay private until the project passes an audit. The current English page appears to say the opposite,
  and the sources I found disagree. Test with one video before relying on it. If videos stay private, apply for the
  audit through YouTube's API compliance form, or fall back to Option A.
- **Token expiry.** Google OAuth apps left in "Testing" status can have refresh tokens that expire after about
  7 days. Publish the consent screen to production, or the automation will silently stop.
- **Quota.** Upload limits are generous for 1 video a day, but check your project's quota page.
- **Quality control.** An unattended pipeline will publish mistakes. Keep at least a weekly look at what is queued.

## Option C: a social scheduling tool
Tools such as Buffer, Later or Metricool can schedule YouTube uploads. Plans, limits and supported formats change,
so check their current pricing and YouTube support. You still upload the files, so this saves little over Option A.

## What I can automate
- Rendering videos from the calendar: yes (the pipeline exists). This can run on a weekly timer through a scheduled
  Claude task, which stores the new videos for you to collect.
- Writing titles, descriptions, tags and pinned comments: yes.
- Logging into your YouTube account, or clicking Publish for you: no. I can't, and I won't ask for your password.
