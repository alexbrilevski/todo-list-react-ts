import { render } from "@testing-library/react";
import EditableSpan from "./EditableSpan";

describe('EditableSpan component', () => {
  it("Matches the snapshot", () => {
    const { asFragment } = render(
      <EditableSpan text="Title" onChangeText={() => { }} />
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
