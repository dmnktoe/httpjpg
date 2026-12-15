import { clearConsent, type ConsentState, setConsent } from "@httpjpg/consent";
import { act, cleanup, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ConsentGate } from "./consent-gate";

const WITHOUT_ANALYTICS: ConsentState = {
  analytics: false,
  monitoring: true,
  preferences: true,
  media: false,
};
const WITH_ANALYTICS: ConsentState = { ...WITHOUT_ANALYTICS, analytics: true };

describe("ConsentGate", () => {
  beforeEach(() => {
    clearConsent();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders nothing without category consent", () => {
    setConsent(WITHOUT_ANALYTICS);

    render(
      <ConsentGate category="analytics">
        <div>tracker</div>
      </ConsentGate>,
    );

    expect(screen.queryByText("tracker")).toBeNull();
  });

  it("renders children once the category is granted", () => {
    setConsent(WITH_ANALYTICS);

    render(
      <ConsentGate category="analytics">
        <div>tracker</div>
      </ConsentGate>,
    );

    expect(screen.getByText("tracker")).toBeInTheDocument();
  });

  it("allows analytics by default before any decision is stored", () => {
    render(
      <ConsentGate category="analytics">
        <div>tracker</div>
      </ConsentGate>,
    );

    expect(screen.getByText("tracker")).toBeInTheDocument();
  });

  it("keeps media blocked before any decision is stored", () => {
    render(
      <ConsentGate category="media">
        <div>embed</div>
      </ConsentGate>,
    );

    expect(screen.queryByText("embed")).toBeNull();
  });

  it("reacts to consent changes", () => {
    setConsent(WITHOUT_ANALYTICS);

    render(
      <ConsentGate category="analytics">
        <div>tracker</div>
      </ConsentGate>,
    );
    expect(screen.queryByText("tracker")).toBeNull();

    act(() => {
      setConsent(WITH_ANALYTICS);
    });

    expect(screen.getByText("tracker")).toBeInTheDocument();
  });

  it("mounts nothing while hydrating over a stored rejection", async () => {
    const onMount = vi.fn();
    function Tracker() {
      useEffect(onMount, []);
      return null;
    }
    const tree = (
      <ConsentGate category="analytics">
        <Tracker />
      </ConsentGate>
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(tree);
    document.body.append(container);
    setConsent(WITHOUT_ANALYTICS);

    const root = await act(async () => hydrateRoot(container, tree));

    expect(onMount).not.toHaveBeenCalled();
    act(() => root.unmount());
    container.remove();
  });

  it("mounts its children after hydrating when the category is allowed", async () => {
    const container = document.createElement("div");
    const tree = (
      <ConsentGate category="analytics">
        <div>tracker</div>
      </ConsentGate>
    );
    container.innerHTML = renderToString(tree);
    document.body.append(container);

    const root = await act(async () => hydrateRoot(container, tree));

    expect(container.textContent).toBe("tracker");
    act(() => root.unmount());
    container.remove();
  });
});
