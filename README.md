# Bookstore UI

The React frontend for the Bookstore application. It uses Vite for local development and production builds, and communicates with the Bookstore backend API for catalog, account, cart, checkout, and payment features.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- The Bookstore backend API for API-powered features

Check your installed versions:

```shell
node --version
npm --version
```

## Installation

Run frontend commands from the project root:

```shell
cd bookstore-ui
npm install
```

## Configuration

The frontend uses `http://localhost:8181/api/v1` as its default backend URL. To use a different backend, copy `.env.example` to `.env` in the project root:

```dotenv
Copy-Item .env.example .env
```

Then set `VITE_API_BASE_URL` in `.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:8181/api/v1
```

Set the value to the backend API base URL and restart the Vite development server. The backend must be running for catalog, account, cart, checkout, and payment requests to succeed.
API responses can use a `success`, `message`, and `data` envelope; the frontend also accepts the previous direct response format.
The book catalog defaults to 20 books per page, sorted by title. Readers can choose 10, 20, 50, or 100 books per page; changing the size returns to the first page.
At payment, readers can select Visa or Mastercard; Visa is selected by default.

## Development

Start the development server from the project root:

```shell
npm run dev
```

Open the URL printed by Vite. The default URL is `http://localhost:3000`. Stop the server with `Ctrl+C`.

## Tests and quality checks

Run the test suite once:

```shell
npm test -- --run
```

The Vitest suite exercises form validation, protected routes, catalog states, cart updates,
checkout and payment flows, and authentication. API calls are mocked; a running backend is
not required. Run `npm test` for watch mode.

Run ESLint:

```shell
npm run lint
```

Create a production build:

```shell
npm run build
```

Serve the production build locally after building:

```shell
npm run preview
```

## Project layout

```text
src/
  api/
    httpClient.js  Axios instance, auth header, and response errors
    services.js    Book, auth, cart, order, and payment API functions
  components/   Shared UI components
  context/      Authentication and cart state
  pages/        Route-level screens
  utils/        Shared utility functions
```
