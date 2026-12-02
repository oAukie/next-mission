# Next Mission

A free, plain-language one-stop shop for service members, veterans and families leaving the military.

- **Live site (unlisted, hidden from search engines):** https://oaukie.github.io/next-mission/
- **Code (public):** https://github.com/oAukie/next-mission
- **Old private claude.ai link (kept for now, no longer updated):** https://claude.ai/artifact/CiGtL1G4pkkf1wdRFK7cPR
- **Built:** Phase 1 and Phase 2, 30 Nov 2026. Phase 3 Steps 1 (GitHub site) and 2 (content) done 1 Dec 2026; Step 3 (shared family plan) planned (see below).

## What's in this folder

| Folder or file | What it is |
|---|---|
| `next-mission/` | The current app. Edit this one. |
| `docs/` | The built website that GitHub Pages serves. Made by `dev/build-site.ps1`; don't edit by hand. |
| `dev/build-site.ps1` | Builds `next-mission/` into `docs/`. |
| `prototypes/phase-1/` | Frozen copy of the Phase 1 prototype (dashboard, timeline, deadlines, directory, guides). |
| `prototypes/phase-2/` | Frozen copy of the Phase 2 prototype (adds the Tools and Library tabs). |
| `prototypes/phase-3/` | Copy of Phase 3 so far (retirement estimator and guide, 230 jobs, 161 terms, printable plan). Updated when Step 3 is done. |
| `dev/serve.ps1` | Preview the app on this computer (see below). |

## The app's files

| File | What to edit it for |
|---|---|
| `index.html` | Page layout, colors, fonts and styles |
| `app.js` | How pages work: quiz, dashboard, timeline, reading settings, read-aloud |
| `tools.js` | The 11 calculators and finders |
| `data/resources.js` | The directory of official links |
| `data/guides.js` | The plain-English guides |
| `data/tasks.js` | Timeline tasks and who sees them |
| `data/deadlines.js` | Deadline rules (days before or after separation) |
| `data/glossary.js` | Jargon decoder terms |
| `data/tooldata.js` | Numbers the tools use: VA pay rates, GI Bill amounts, state taxes and cost of living, job list, resume terms |

## Yearly update checklist

Numbers that change and where to check them:

1. **VA disability pay rates:** new rates start every December 1. va.gov/disability/compensation-rates/veteran-rates/
2. **GI Bill amounts:** new rates start every August 1. va.gov/education/benefit-rates/post-9-11-gi-bill-rates/
3. **State tax on military retired pay:** check each January. Each state's revenue department.
4. **Cost of living index:** MERIC publishes it each quarter. meric.mo.gov/data/cost-living-data-series
5. **Links:** spot-check the directory twice a year.

Each block in `data/tooldata.js` says where its numbers came from and when they were checked.

## Preview on this computer

Run this in PowerShell from this folder, then open http://localhost:8765/

```powershell
powershell -ExecutionPolicy Bypass -File .\dev\serve.ps1
```

To preview the built site exactly as it will look online, build it, then open http://localhost:8766/

```powershell
powershell -ExecutionPolicy Bypass -File .\dev\serve.ps1 -Root .\docs -Port 8766 -Plain
```

## Publish a change to the live site

1. Edit files in `next-mission/`.
2. Build the site:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\dev\build-site.ps1
   ```

3. Commit and push (GitHub updates the site in about a minute):

   ```powershell
   git add -A
   git commit -m "Describe the change"
   git push
   ```

## Phase 3 plan (approved 30 Nov 2026)

**Goal:** go deeper on content, put the app on a GitHub site that friends and family can test, and add a live shared family plan.

### Step 1: GitHub site (first, so testers can start). Done 30 Nov 2026
- **You:** sign in to GitHub once from this computer (a one-time code in your browser; nobody else sees your password).
- **Me:**
  - Create a **public** repository named `next-mission` under your account.
  - Add a build step (`dev/build-site.ps1`) that turns `next-mission/` into a full web page.
  - Tell search engines not to list the site.
  - Turn on GitHub Pages at `https://<your-username>.github.io/next-mission/`.
- **Privacy:** the code is public on GitHub. The site is unlisted, not secret, so anyone with the link can open it.
- **After you've checked the new site:** the old claude.ai link gets a short note pointing to it.
- **From then on:** each change is edit, build, commit and push. The site updates in about a minute.

### Step 2: Content. Done 1 Dec 2026
- **Retirement deep dive:**
  - A new guide.
  - A retirement pay estimator. Active duty High-3 is 2.5% per year of service and BRS is 2.0% per year, times the average of your highest 36 months of base pay. Guard and Reserve years come from points ÷ 360, with pay usually starting at 60. You type in your own pay numbers.
  - The Survivor Benefit Plan (SBP) decision: cost, payout and the spouse's written consent.
  - Your TSP after service, and retiree ID and TRICARE steps.
  - Every rule gets checked against DFAS, VA and TSP before writing.
- **Job translator:** from about 60 jobs to 150+ across all six branches, adding officer and warrant officer jobs.
- **Jargon decoder:** from 80 to 150+ terms, including branch-specific slang.
- **Printable checklist:** a "Print my plan" page with your profile, timeline and deadlines, formatted for paper or "Save as PDF". It works on the GitHub site, but not on the old claude.ai link.

### Step 3: Live shared family plan (Supabase)
- **You:** create a free Supabase account and project (you can sign up with GitHub). Then send me the project URL and the public "anon" key, which is designed to sit in a web page.
- **Me:**
  - "Share my plan" creates a private plan with a secret key. Your spouse joins from a link or code.
  - Checked tasks, separation date and profile basics are encrypted on the phone before upload, so Supabase only stores scrambled data.
  - Both phones stay in sync.
  - "Stop sharing" deletes the online copy.
  - The database gets locked down so a plan can only be read with its secret.
  - The Me page's privacy text gets updated.

### Testing
- Friends and family test after Step 1.
- Each step is checked at phone width, in light and dark themes, with the test personas, plus a link check.
- Each finished step gets a frozen copy in `prototypes/phase-3/`.

## Parked ideas (not approved yet)

- **New guides:** VA home loan, education beyond the GI Bill, legal and records, starting a business.
- **New tracks:** medical separation, a deeper Guard and Reserve track, a spouse and family track.
- **Tools:** VA calculator with dependents, a VA claim evidence tracker, comparing job offers, copy-a-summary buttons.
- **Site features:**
  - works offline
  - calendar file download
  - tester feedback button
  - sources and "last checked" dates on each page
  - report-a-broken-link
  - progress backup
- **Bigger ideas:**
  - Spanish version
  - scam warnings
  - documents-to-grab checklist
  - AI assistant chat
  - mentor connect
  - local events
  - veteran stories

Not affiliated with DoD, the VA or any military branch.
