import { createEvent, fireEvent, render, screen } from "@testing-library/react";

import { CanvasItem, type CanvasItemProps } from "./canvas-item";
import { type BuilderItem, emptySpacing } from "./lib";

function item(overrides: Partial<BuilderItem> = {}): BuilderItem {
  return {
    id: "item-a",
    type: "headline",
    x: 10,
    y: 1,
    w: 4,
    h: 2,
    spacing: emptySpacing(),
    data: { text: "Hello", level: "2" },
    ...overrides,
  };
}

function renderItem(props: Partial<CanvasItemProps> = {}) {
  const handlers = { onSelect: vi.fn(), onStartDrag: vi.fn(), onDelete: vi.fn() };
  const view = render(
    <CanvasItem item={item()} viewport="lg" cols={12} selected={false} {...handlers} {...props} />,
  );
  return { ...handlers, ...view };
}

describe("CanvasItem", () => {
  it("keeps an item inside the columns and labels its size", () => {
    const { container } = renderItem({ cols: 12 });

    const cell = container.firstElementChild as HTMLElement;
    expect(cell.style.gridColumn).toBe("9 / span 4");
    expect(cell.style.gridRow).toBe("2 / span 2");
    expect(screen.getByText("· 4×2")).toBeInTheDocument();
  });

  it("pads the block by 4px until spacing is set", () => {
    renderItem();

    const block = screen.getByRole("button", { name: "Headline block" });
    expect(block.style.paddingTop).toBe("4px");
    expect(block.style.paddingLeft).toBe("4px");
  });

  it("shows the delete button and answers Delete only when selected", () => {
    const unselected = renderItem();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("button", { name: "Headline block" }), { key: "Delete" });
    expect(unselected.onDelete).not.toHaveBeenCalled();
    unselected.unmount();

    const selected = renderItem({ selected: true });
    fireEvent.keyDown(screen.getByRole("button", { name: "Headline block" }), {
      key: "Backspace",
    });
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(selected.onDelete).toHaveBeenCalledTimes(2);
  });

  it("starts a move from the block and a resize from the handle", () => {
    const { onStartDrag, onSelect } = renderItem();

    const block = screen.getByRole("button", { name: "Headline block" });
    fireEvent.pointerDown(block);
    fireEvent.click(block);
    fireEvent.pointerDown(screen.getByRole("button", { name: "Resize" }));

    expect(onStartDrag.mock.calls.map(([mode]) => mode)).toEqual(["move", "resize"]);
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it("keeps presses on the delete button and the handle from reaching the block", () => {
    const { onStartDrag, onSelect } = renderItem({ selected: true });

    const deleteButton = screen.getByRole("button", { name: "Delete" });
    const pointerDown = createEvent.pointerDown(deleteButton);
    const stopPointerDown = vi.spyOn(pointerDown, "stopPropagation");
    fireEvent(deleteButton, pointerDown);
    const handle = screen.getByRole("button", { name: "Resize" });
    const click = createEvent.click(handle);
    const stopClick = vi.spyOn(click, "stopPropagation");
    fireEvent(handle, click);

    expect(stopPointerDown).toHaveBeenCalled();
    expect(stopClick).toHaveBeenCalled();
    expect(onStartDrag).not.toHaveBeenCalled();
    expect(onSelect).not.toHaveBeenCalled();
  });
});
