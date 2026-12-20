# Library Management System

A circulation system for libraries that lend books to students. Staff can see which copies are available, who has a book and when it is due. Students can check their own loans and fines without asking at the circulation desk.

**React 19 · TypeScript · Laravel 12 · Sanctum · MySQL**

## Two views of the same library

| Workflow | Staff | Students |
| --- | --- | --- |
| Catalog | Add or edit books, copy counts and shelf locations | Browse titles and check availability |
| Circulation | Issue books, filter overdue loans and record returns | Review current loans, due dates and borrowing history |
| Accounts | View student records and suspend or reactivate accounts | Register and view a personal profile |
| Fines | Review outstanding balances and mark fines as paid | Check personal fines and payment status |

## Follow a loan

1. **Issue.** Staff select an active student and a book with an available copy. The due date must fall between today and 14 days from today.
2. **Reserve a copy.** The [circulation controller](Backend/app/Http/Controllers/Api/IssuedBookController.php) locks the book row and records the loan and stock change in a database transaction.
3. **Track overdue days.** The [fine calculation](Backend/app/Support/LmsFormatter.php) uses a daily rate of 20 after the due date. The [fine synchronizer](Backend/app/Support/FineSynchronizer.php) updates overdue records.
4. **Return.** The system records the return date, restores one available copy and fixes the final fine. It rejects a second return for the same loan.

## Run locally

Use PHP 8.2–8.4 with MySQL support, Composer, MySQL, Node.js 22.12 or later and npm. The directory names `Backend` and `Frontend` are case-sensitive on Linux.

### 1. Prepare the database and API

Create an empty local MySQL database. From the root of a fresh clone, run

```bash
cd Backend
composer install
cp .env.example .env
php artisan key:generate
```

Set `DB_DATABASE`, `DB_USERNAME` and `DB_PASSWORD` in `Backend/.env` for the local database. Then start the API.

```bash
php artisan migrate --seed
php artisan serve --port=8000
```

The [demo seeder](Backend/database/seeders/DatabaseSeeder.php) creates staff and student accounts, three titles and an overdue loan. Use the seeded logins only in a local development environment.

### 2. Start the web app

Open a second terminal at the repository root.

```bash
cd Frontend
npm ci
npm run dev
```

Open [the login page](http://localhost:3000/login). The [API client](Frontend/src/api/axios.ts) defaults to `http://localhost:8000/api`. To use another API address, set `VITE_API_BASE_URL` in `Frontend/.env.local` and restart Vite.

### 3. Try the overdue loan

On a fresh seed, **Clean Code** has four copies. One is on loan and six days overdue. Sign in as the seeded administrator and find it under issued books. On the day of seeding, the expected fine is **6 × 20 = 120**. Record the return and check that availability goes from three copies to four. The fine remains on the student's account until staff record payment.

[Frontend routes](Frontend/src/App.tsx) · [API routes](Backend/routes/api.php) · [Database migrations](Backend/database/migrations/)
