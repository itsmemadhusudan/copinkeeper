# CoinKeeper

A personal expense tracker built with Next.js and SQLite. Manually record income and expenses, view monthly summaries, and track your remaining bank balance — all running locally on your PC with password protection.

## Features

- **Dashboard** — live balance, monthly summary, and month-filtered transactions
- **Transactions** — full CRUD with filters (all months, type, category, search)
- **Reports** — ledger, income statement, monthly performance, print export, email PDF reports
- **Settings** — opening balance, categories, password, email report status
- **Email notifications** — expense alerts, automatic month-end PDF reports, annual statement PDFs
- **Dynamic data** — every page reads live from SQLite; changes update dashboard, transactions, and reports instantly

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- SQLite + Prisma ORM
- NextAuth.js (email/password + Google OAuth)

## Sign-in options

- **Email & password** — uses `ADMIN_EMAIL` / `ADMIN_PASSWORD` (or password set in Settings)
- **Google** — personal use only; restricted to `ALLOWED_GOOGLE_EMAIL` (defaults to `ADMIN_EMAIL`)

### Google OAuth setup

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an OAuth 2.0 Client ID (Web application).
2. Add authorized redirect URI:
   - `http://localhost:3000/api/auth/callback/google`
3. Copy the **Client ID** and **Client secret** into `.env`:

```env
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
ALLOWED_GOOGLE_EMAIL="your@gmail.com"
AUTH_URL="http://localhost:3000"
```

Only the email in `ALLOWED_GOOGLE_EMAIL` can sign in with Google.
- Tailwind CSS + shadcn/ui

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file and edit it:

```bash
cp .env.example .env
```

Set these values in `.env`:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="your-random-secret-here"
ADMIN_EMAIL="you@example.com"
ADMIN_PASSWORD="your-secure-password"
INITIAL_BALANCE="0"
```

### 3. Set up the database

```bash
npx prisma migrate dev
npx prisma db seed
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with your admin credentials.

## Balance Calculation

```
Current Balance = Opening Balance + Total Income − Total Expenses
```

Set your **opening balance** in Settings when you first start tracking. All amounts are stored precisely (×100 internally) to avoid rounding errors.

## Backup

Your data lives in `dev.db` at the project root. Back it up by copying that file.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed admin user and categories |

## Default Login (development)

If you used the default `.env`:

- Email: `admin@coinkeeper.local`
- Password: `admin123`

Change these in `.env` before seeding, or update your password in Settings after first login.

## Email reports

CoinKeeper can email you when expenses are recorded and send PDF financial reports.

### What gets emailed

| Trigger | When | Content |
|---------|------|---------|
| New expense | Immediately after you add an expense | Summary email to `REPORT_EMAIL` |
| Month-end report | Automatically on days 1–3 of each month (when you open the dashboard) | Previous month PDF report |
| Manual monthly report | Reports page → **Email Monthly Report** | Selected month PDF |
| Annual statement | Reports page → **Email {year} Statement (PDF)** | Full calendar year summary PDF |

### Gmail SMTP setup

1. Enable 2-Step Verification on your Google account.
2. Create an [App Password](https://myaccount.google.com/apppasswords) for "Mail".
3. Add to `.env`:

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="your@gmail.com"
SMTP_PASSWORD="your-16-char-app-password"
REPORT_EMAIL="your@gmail.com"
```

`REPORT_EMAIL` is where reports and expense notifications are delivered (defaults to `ADMIN_EMAIL` if omitted).

### Optional: external cron for month-end reports

If the app is not opened at the start of a month, you can call the cron endpoint instead:

```bash
curl -H "Authorization: Bearer YOUR_CRON_SECRET" http://localhost:3000/api/cron/month-end
```

Set `CRON_SECRET` in `.env` and schedule this with Windows Task Scheduler or a hosting cron job.
