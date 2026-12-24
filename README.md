# To-Do List

A task manager with multiple to-do lists, inline editing and authentication.

Built with React 19, TypeScript, Redux Toolkit and Material UI, with components documented in Storybook and a [backend](https://github.com/alexbrilevski/todo-list-backend) on Express and MongoDB.

## Features

- **Authentication:** login with a validated form, logout
- **To-do lists:** create, rename and delete lists
- **Tasks:** add, rename, complete and delete tasks
- **Filters:** show all, active or completed tasks in each list
- **Request feedback:** controls are disabled while a list is updating, and errors appear in a snackbar

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, TypeScript, Material UI |
| State | Redux Toolkit, React Redux |
| Forms | Formik |
| Routing | React Router 7 |
| HTTP | Axios |
| Testing | Vitest, React Testing Library, Storybook |
| Tooling | Vite, ESLint, Yarn 4 |

## Implementation notes

- State is split into Redux Toolkit slices, one per area (app, auth, todo lists, tasks). Components read it through named slice selectors and the typed `useAppSelector` and `useAppDispatch` hooks.
- Server requests are async thunks created with a typed `createAppAsyncThunk`. The app slice tracks the loading status and errors of every request with `isPending`, `isFulfilled` and `isRejected` matchers, so thunks don't dispatch status actions themselves.
- Routes are declared in `App` with `PATH` constants. A `ProtectedRoute` wrapper sends logged-out users to the login page and logged-in users away from it.
- `memo` and `useCallback` limit re-renders of lists and tasks.
- Slices have unit tests, components have snapshot tests, and routing has render tests.
- Storybook stories also run as browser tests through the Vitest addon.

## Getting started

You need Node.js 22 or newer, Yarn 4 (through Corepack) and MongoDB.

The app works with its own REST API, built with Express and MongoDB: [todo-list-backend](https://github.com/alexbrilevski/todo-list-backend). Start it first by following its README, so that it runs on `http://localhost:5000`. Then create the test user from the backend folder:

```bash
npm run seed
```

Start the client:

```bash
corepack enable
yarn install
yarn dev
```

Open `http://localhost:3000` and log in as `test@example.com` with the password `test`.

The client talks to `http://localhost:5000/api/v1/` by default. To use another API address, copy `.env.example` to `.env.local` and set `VITE_API_URL`:

```bash
cp .env.example .env.local
```

## Scripts

| Command | Description |
|---|---|
| `yarn dev` | Start the development server |
| `yarn build` | Check types and build for production |
| `yarn preview` | Preview the production build |
| `yarn test` | Run unit, snapshot and Storybook tests in watch mode |
| `yarn storybook` | Start Storybook on port 9009 |
| `yarn lint` | Run ESLint |

Storybook tests need a browser: run `yarn playwright install chromium` once.

## Project structure

```
src/
  app/                 root App component, store, typed hooks and createAppAsyncThunk,
                       app slice (initialization, request status and errors)
    components/        app-wide components (AppHeader, ErrorSnackbar)
  common/              code shared across features
    actions/           actions shared by several slices (clearData on logout)
    api/               axios instance, response types and result codes
    components/        reusable UI components with their tests (AddItemForm, EditableSpan, ProtectedRoute)
    routing/           route paths (PATH)
    types/             shared types
    utils/             helpers that turn failed requests into thunk rejection values
  features/            one folder per feature
    auth/
      api/             auth API requests
      model/           auth slice, thunks and tests
      ui/              Login page
    todoLists/
      api/             todo lists and tasks API requests
      model/           todo lists and tasks slices, thunks and tests
      types/           todo list and task types
      ui/              todo lists page, TodoList and Task components (+ tests)
  tests/               test setup
```

Imports from another folder use the `@/` alias for `src/` (e.g. `@/app/hooks`).
