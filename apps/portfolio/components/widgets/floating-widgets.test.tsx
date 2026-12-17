import { render, screen } from "@testing-library/react";
import type { ComponentType } from "react";

vi.mock("@/components/ui/nostalgia-slideshow", () => ({
  NostalgiaSlideshow: () => <p>NostalgiaSlideshow</p>,
}));
vi.mock("./now-playing-widget", () => ({ NowPlayingWidget: () => <p>NowPlayingWidget</p> }));
vi.mock("./psn-card", () => ({ PSNCard: () => <p>PSNCard</p> }));
vi.mock("./calendar-widget", () => ({ CalendarWidget: () => <p>CalendarWidget</p> }));
vi.mock("./buddy-list-widget", () => ({ BuddyListWidget: () => <p>BuddyListWidget</p> }));
vi.mock("./record-crate-widget", () => ({ RecordCrateWidget: () => <p>RecordCrateWidget</p> }));
vi.mock("./jukebox-widget", () => ({ JukeboxWidget: () => <p>JukeboxWidget</p> }));
vi.mock("./video-store-widget", () => ({ VideoStoreWidget: () => <p>VideoStoreWidget</p> }));
vi.mock("./weather-dashboard-widget", () => ({
  WeatherDashboardWidget: () => <p>WeatherDashboardWidget</p>,
}));
vi.mock("./activity-monitor-widget", () => ({
  ActivityMonitorWidget: () => <p>ActivityMonitorWidget</p>,
}));
vi.mock("./x-client-widget", () => ({ XClientWidget: () => <p>XClientWidget</p> }));
vi.mock("./feed-panel-widget", () => ({ FeedPanelWidget: () => <p>FeedPanelWidget</p> }));

import * as floatingWidgets from "./floating-widgets";

const WIDGETS = Object.entries(floatingWidgets) as [string, ComponentType<object>][];

function stubViewport(widthRem: number) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: widthRem >= Number(/min-width: ([\d.]+)rem/.exec(query)?.[1] ?? Infinity),
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("floating widgets", () => {
  it.each(WIDGETS)("%s loads its widget where it floats", async (name, Widget) => {
    stubViewport(80);

    render(<Widget />);

    expect(await screen.findByText(name.replace(/^Lazy/, ""))).toBeInTheDocument();
  });

  it("brings only now playing to a tablet", async () => {
    stubViewport(50);

    render(
      <>
        {WIDGETS.map(([name, Widget]) => (
          <Widget key={name} />
        ))}
      </>,
    );

    expect(await screen.findByText("NowPlayingWidget")).toBeInTheDocument();
    expect(screen.getAllByRole("paragraph")).toHaveLength(1);
  });

  it("brings nothing to a phone", () => {
    stubViewport(24);

    const { container } = render(
      <>
        {WIDGETS.map(([name, Widget]) => (
          <Widget key={name} />
        ))}
      </>,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
