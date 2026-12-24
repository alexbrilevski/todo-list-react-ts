import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

const renderAt = (isAllowed: boolean) => render(
  <MemoryRouter initialEntries={["/private"]}>
    <Routes>
      <Route element={<ProtectedRoute isAllowed={isAllowed} redirectPath="/login" />}>
        <Route path="/private" element={<p>Private page</p>} />
      </Route>
      <Route path="/login" element={<p>Login page</p>} />
    </Routes>
  </MemoryRouter>
);

describe('ProtectedRoute component', () => {
  it("Renders the nested route when allowed", () => {
    renderAt(true);

    expect(screen.getByText("Private page")).toBeInTheDocument();
    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
  });

  it("Redirects when not allowed", () => {
    renderAt(false);

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Private page")).not.toBeInTheDocument();
  });

  it("Renders children instead of nested routes when given", () => {
    render(
      <MemoryRouter>
        <ProtectedRoute isAllowed redirectPath="/login">
          <p>Child content</p>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText("Child content")).toBeInTheDocument();
  });
});
