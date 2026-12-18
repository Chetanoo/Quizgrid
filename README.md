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
npm run dev
```

The app opens on http://localhost:5173, the API on http://localhost:3000.

## Check it

```bash
npm run check    # format, lint, types and tests
npm run format   # fix the formatting
```

GitHub Actions runs the same checks on every pull request.
