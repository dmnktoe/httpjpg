import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import RootNotFound, { metadata } from "./not-found";

describe("RootNotFound", () => {
  it("renders the branded 404 screen", () => {
    render(<RootNotFound />);
    expect(screen.getByRole("heading", { level: 1, name: "⇝404⇝" })).toBeInTheDocument();
    expect(screen.queryByText("page_not_found")).not.toBeInTheDocument();
  });

  it("titles the tab", () => {
    expect(metadata.title).toBe("Not Found");
  });
});
