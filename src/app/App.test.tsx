import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { setupStore } from "./store";
import { PATH } from "@/common/routing/paths";
import App from "./App";

const renderApp = (path: string, isLoggedIn: boolean) => {
  const store = setupStore({
    app: { isInitialized: true, status: "idle", error: null },
    auth: { isLoggedIn },
    todoLists: [
      { id: "todoId1", title: "What to learn", addedDate: "", order: 0, filter: "all", entityStatus: "idle" },
    ],
    tasks: { todoId1: [] },
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        {/* isDemo skips app initialization and data loading */}
        <App isDemo />
      </MemoryRouter>
    </Provider>
  );
};

const loginPageText = /use the test account credentials/i;

describe('App routing', () => {
  it("Shows todo lists on the main page when logged in", () => {
    renderApp(PATH.Main, true);

    expect(screen.getByText("What to learn")).toBeInTheDocument();
  });

  it("Redirects from the main page to login when logged out", () => {
    renderApp(PATH.Main, false);

    expect(screen.getByText(loginPageText)).toBeInTheDocument();
    expect(screen.queryByText("What to learn")).not.toBeInTheDocument();
  });

  it("Redirects from login to the main page when logged in", () => {
    renderApp(PATH.Login, true);

    expect(screen.getByText("What to learn")).toBeInTheDocument();
    expect(screen.queryByText(loginPageText)).not.toBeInTheDocument();
  });

  it("Shows the 404 page for unknown paths", () => {
    renderApp("/unknown", true);

    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
