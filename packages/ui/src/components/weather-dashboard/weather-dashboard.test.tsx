import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WeatherDashboard, type WeatherDashboardDay } from "./weather-dashboard";

const DAYS: WeatherDashboardDay[] = [
  { label: "Fri", kind: "rain", high: 8.4, low: 2.6 },
  { label: "Sat", kind: "snow", high: 0.2, low: -3.7 },
];

describe("WeatherDashboard", () => {
  it("shows the temperature, the place, the range and the days ahead", () => {
    render(
      <WeatherDashboard
        place="Kassel"
        temperature={7.4}
        kind="partly"
        condition="partly cloudy"
        high={9}
        low={-2}
        days={DAYS}
        forecastOpen
        onForecastToggle={() => {}}
      />,
    );

    expect(screen.getByRole("button", { name: "Kassel, 7°, partly cloudy" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(document.querySelector("[data-weather-dashboard-temperature]")).toHaveTextContent("7°");
    expect(screen.getByText(/H 9°\s+L −2°/)).toBeInTheDocument();
    const days = document.querySelectorAll("[data-weather-dashboard-day]");
    expect(days).toHaveLength(2);
    expect(days[1]).toHaveTextContent("Sat0°−4°");
    expect(days[0]?.querySelector("[data-weather-glyph]")).toHaveAttribute(
      "data-weather-glyph",
      "rain",
    );
  });

  it("folds the days away from the panel", () => {
    const onForecastToggle = vi.fn();
    const { rerender } = render(
      <WeatherDashboard
        temperature={7}
        kind="clear"
        days={DAYS}
        forecastOpen
        onForecastToggle={onForecastToggle}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "7°" }));
    expect(onForecastToggle).toHaveBeenCalledOnce();

    rerender(
      <WeatherDashboard
        temperature={7}
        kind="clear"
        days={DAYS}
        forecastOpen={false}
        onForecastToggle={onForecastToggle}
      />,
    );
    expect(screen.getByRole("list", { hidden: true })).not.toBeVisible();
  });

  it("paints the night sky", () => {
    render(
      <WeatherDashboard
        temperature={-1}
        kind="clear"
        night
        forecastOpen
        onForecastToggle={() => {}}
      />,
    );

    expect(document.querySelector("[data-weather-dashboard-panel]")).toHaveAttribute(
      "data-sky",
      "night",
    );
  });

  it("checks the sky while loading and says when there is none", () => {
    const { rerender } = render(
      <WeatherDashboard place="Kassel" loading forecastOpen onForecastToggle={() => {}} />,
    );
    expect(screen.getByText("Checking the sky…")).toBeInTheDocument();
    expect(document.querySelector("[data-weather-glyph]")).toBeNull();

    rerender(<WeatherDashboard place="Kassel" forecastOpen onForecastToggle={() => {}} />);
    expect(screen.getByText("No weather right now.")).toBeInTheDocument();
  });

  it("credits the data in a new tab", () => {
    render(
      <WeatherDashboard
        temperature={7}
        forecastOpen
        onForecastToggle={() => {}}
        credit={{ href: "https://open-meteo.com/", label: "Weather data by Open-Meteo" }}
      />,
    );

    const link = screen.getByRole("link", { name: "Weather data by Open-Meteo" });
    expect(link).toHaveAttribute("href", "https://open-meteo.com/");
    expect(link).toHaveAttribute("target", "_blank");
  });
});
