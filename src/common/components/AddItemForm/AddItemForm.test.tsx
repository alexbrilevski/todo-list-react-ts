import { render } from "@testing-library/react";
import AddItemForm from "./AddItemForm";

describe('AddItemForm component', () => {
  it("Matches the snapshot", () => {
    const { asFragment } = render(
      <AddItemForm addItem={() => { }} />
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
