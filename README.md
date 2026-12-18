# To-Do List

A task manager with multiple to-do lists, inline editing and authentication.

Built with React 19, TypeScript, Redux and Material UI, with components documented in Storybook and a [backend](https://github.com/alexbrilevski/todo-list-backend) on Express and MongoDB.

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
| State | Redux, Redux Thunk |
| Forms | Formik |
| Routing | React Router 7 |
| HTTP | Axios |
| Testing | Vitest, React Testing Library, Storybook |
| Tooling | Vite, ESLint, Yarn 4 |

## Implementation notes

- Reducers, actions and thunks are fully typed, with typed `useAppSelector` and `useAppDispatch` hooks.
- `memo` and `useCallback` limit re-renders of lists and tasks.
- Reducers have unit tests, and components have snapshot tests.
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

The API address is set in `src/api/todoListsApi.ts`.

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
  app/                 root App component, store, typed hooks, app-level reducer
    components/        app-wide components (AppHeader, ErrorSnackbar)
  common/              code shared across features
    api/               axios instance and common response types
    components/        reusable UI components with their tests (AddItemForm, EditableSpan)
    types/             shared types
    utils/             error handling helpers
  features/            one folder per feature
    auth/
      api/             auth API requests
      model/           reducer and thunks
      ui/              Login page
    todolists/
      api/             todolists and tasks API requests
      model/           reducers, thunks and reducer tests
      types/           todolist and task types
      ui/              todolists page, ToDoList and Task components (+ tests)
  stories/             Storybook stories
  tests/               test setup
```

Imports from another folder use the `@/` alias for `src/` (e.g. `@/app/hooks`). See [docs/architecture.md](docs/architecture.md) for the architecture guidelines and roadmap.
