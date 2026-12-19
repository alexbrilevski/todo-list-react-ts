import type { RequestStatus } from "@/common/types/requestStatus";
import { appReducer, setAppErrorAC, setAppStatusAC, type AppState } from "./appReducer";

let startState: AppState;

beforeEach(() => {
  startState = {
    isInitialized: false,
    status: "idle",
    error: null,
  };
});

test("App status is set to state correctly", () => {
  const newStatus: RequestStatus = "loading";
  const endState = appReducer(startState, setAppStatusAC({ status: newStatus }));

  expect(startState.status).toBe("idle");
  expect(endState.status).toBe(newStatus);
});

test("Correct error message should be set to state", () => {
  const error: string | null = "Some error";
  const endState = appReducer(startState, setAppErrorAC({ error }));

  expect(startState.error).toBe(null);
  expect(endState.error).toBe(error);
});
