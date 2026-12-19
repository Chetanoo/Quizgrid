# Quizgrid

A quiz app for preparing for job interviews, starting with React.

## Structure

- `web`: React app
- `api`: Express app
- `shared`: types of the API contract, used by both

## Run it

You need Node 22.22.2 or newer.

```bash
npm install
npm run db:setup             # creates the tables and loads the questions
npm run user:password Anna   # creates a user and shows the password once
npm run dev
```

Before `db:setup`, copy `api/.env.example` to `api/.env` and add the address of a Postgres
database. Run `db:setup` again after every change in `api/migrations` or `api/src/content`.

Run `user:password` again for a new password. It logs the user out on all devices.

The app opens on http://localhost:5173, the API on http://localhost:3000.

## Online

`render.yaml` describes the service on [Render](https://render.com). Every merge to `master` builds
and starts a new version, and the build also runs `db:setup` on the online database.

To create a user there, put the address of the online database into `api/.env.online`:

```
DATABASE_URL=...
```

Then run `npm run user:password:online Anna`. Git ignores the file.

## Check it

```bash
npm run check    # format, lint, types and tests
npm run format   # fix the formatting
```

GitHub Actions runs the same checks on every pull request.
