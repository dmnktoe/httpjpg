import { render } from "@testing-library/react";

import { TrophyPodiumMiniature } from "./trophy-podium-miniature";

describe("TrophyPodiumMiniature", () => {
  it("shows the earned trophy's icon on the medal, where the card lands", () => {
    const { container } = render(
      <TrophyPodiumMiniature grade="gold" icon="https://image.test/trophy.png" />,
    );

    expect(container.querySelector("[data-trophy-podium-miniature]")).toHaveAttribute(
      "data-grade",
      "gold",
    );
    expect(container.querySelector("[data-dock-target] image")).toHaveAttribute(
      "href",
      "https://image.test/trophy.png",
    );
  });

  it("sparkles for platinum only", () => {
    const sparkles = (grade: "platinum" | "gold") =>
      render(<TrophyPodiumMiniature grade={grade} />).container.querySelectorAll(
        'path[fill="#ffffff"]',
      ).length;

    expect(sparkles("platinum")).toBeGreaterThan(sparkles("gold"));
  });

  it("stands an empty silver cup without a trophy", () => {
    const { container } = render(<TrophyPodiumMiniature />);

    expect(container.querySelector("[data-trophy-podium-miniature]")).not.toHaveAttribute(
      "data-grade",
    );
    expect(container.querySelector("image")).toBeNull();
    expect(container.querySelector("[data-dock-target]")).not.toBeNull();
  });

  it("draws the cup's facets without a gradient each, so the dock stays light", () => {
    const { container } = render(<TrophyPodiumMiniature grade="gold" />);

    expect(container.querySelectorAll("*").length).toBeLessThan(1500);
  });

  it("gives every gradient its own id", () => {
    const { container } = render(
      <>
        <TrophyPodiumMiniature grade="gold" />
        <TrophyPodiumMiniature grade="bronze" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((node) => node.id);

    expect(new Set(ids).size).toBe(ids.length);
  });
});
