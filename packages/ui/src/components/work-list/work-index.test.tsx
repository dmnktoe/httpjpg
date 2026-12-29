import { render, screen } from "@testing-library/react";

import { WorkIndex } from "./work-index";
import { WorkList } from "./work-list";

const WORKS = [
  {
    title: "Radio",
    slug: "radio",
    images: [{ url: "https://example.com/radio.jpg", alt: "studio" }],
    date: "2019-06-01 00:00",
    dateEnd: "2023-06-01 00:00",
    tags: ["Branding", "Branding", "iOS"],
  },
  {
    title: "Clip",
    slug: "clip",
    images: [
      {
        url: "",
        alt: "clip",
        videoUrl: "https://example.com/clip.mp4",
        videoPoster: "https://example.com/poster.jpg",
      },
    ],
    date: new Date("2024-05-01T00:00:00Z"),
    baseUrl: "/projects",
  },
  { title: "Bare", slug: "bare", images: [] },
];

describe("WorkIndex", () => {
  it("lists each work as one link with its years and tags", () => {
    render(<WorkIndex works={WORKS} />);

    const radio = screen.getByRole("link", { name: /Radio/ });
    expect(radio).toHaveAttribute("href", "/work/radio");
    expect(radio).toHaveTextContent("2019–2023");
    expect(radio).toHaveTextContent("Branding, iOS");
    expect(screen.getByRole("link", { name: /Clip/ })).toHaveAttribute("href", "/projects/clip");
    expect(screen.getByText("2024")).toBeInTheDocument();
  });

  it("previews the first picture, or a clip's poster", () => {
    render(<WorkIndex works={WORKS} />);

    expect(screen.getByRole("link", { name: /Radio/ })).toHaveAttribute(
      "data-preview-image",
      "https://example.com/radio.jpg",
    );
    expect(screen.getByRole("link", { name: /Clip/ })).toHaveAttribute(
      "data-preview-image",
      "https://example.com/poster.jpg",
    );
    expect(screen.getByRole("link", { name: "Bare" })).not.toHaveAttribute("data-preview-image");
  });

  it("stands in for the cards of a work list", () => {
    render(<WorkList works={WORKS} variant="index" />);

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
