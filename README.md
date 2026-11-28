# LinksBridge

Business acquisition marketplace. This repository currently contains the architecture and a verified development environment. Product features are not implemented yet.

Architecture: [docs/architecture](docs/architecture/README.md) and [architecture.md](architecture.md).

## Layout

```text
backend/    Laravel 13 API
web/        Next.js
mobile/     Flutter (Android and iOS)
docs/       Architecture
scripts/    Local PostgreSQL and Redis
```

## Start local services

These commands were run successfully on this machine. PostgreSQL and Redis are already running after setup.

```text
PostgreSQL:
powershell -File scripts/postgres.ps1

Redis:
powershell -File scripts/redis.ps1
```

PostgreSQL uses the already installed 18 binaries with a project-local data directory on `127.0.0.1:5434`. The database name and user are `linksbridge`. The password is in `backend/.env` (`DB_PASSWORD`). System clusters on ports 5432 and 5433 were left unchanged.

Redis 8.10.2 listens on `127.0.0.1:6379`. It is a user process, not a Windows service.

Open a new terminal before using `php` or `composer`. Both were added to the user PATH.

## Start the applications

```text
Backend only:
cd backend
php artisan serve
```

Verified: `http://127.0.0.1:8000/up` returns 200. `GET /api/user` without a token returns 401.

`composer run dev` is defined by Laravel and also starts the queue listener, logs, and Vite. It was not used for verification. The API does not need the Vite dev server.

```text
Web:
cd web
npm run dev
```

Verified: the dev server became ready and `GET /` returned 200. If port 3000 is already taken, Next.js picks the next free port.

## Edit the public homepage

Open `/admin/homepage-contents` in the Laravel admin panel. Choose the hero image and drag/zoom it in the 16:9 crop editor, customize the title size and text colors, then enable **Publish on homepage** and save. The paragraph stays at 19px. Only published settings appear on the public homepage.

```text
Mobile:
powershell -ExecutionPolicy Bypass -File scripts\mobile-dev.ps1
```

For USB-connected Android testing, this script starts or verifies PostgreSQL and the API, checks the database connection, sets up ADB port forwarding, then runs Flutter against `127.0.0.1:8000`. The API runs separately from Flutter, so stopping Flutter does not stop the backend. Keep the PC awake and the phone connected for long test sessions. Use `-SetupOnly` to start/check services and forwarding without launching Flutter. iOS cannot be compiled on Windows.

## Checks

```text
cd backend
php artisan test
vendor/bin/pint --test
vendor/bin/phpstan analyse --memory-limit=512M

cd web
npm run typecheck
npm run lint

cd mobile
flutter analyze
flutter test
```

Migrations have not been run. The LinksBridge schema is not created yet.
