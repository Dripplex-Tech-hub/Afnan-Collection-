import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AdvertisingSlideshow } from "./AdvertisingSlideshow";

const slides = ["One", "Two", "Three"].map((id) => ({ id, alt: id, url: "/" + id + ".webp" }));

function motion(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("rotates every five seconds without repeats and supports a pause and manual advance", () => {
  motion(false);
  vi.useFakeTimers();
  render(<AdvertisingSlideshow slides={slides} />);
  const first = screen.getByRole("img").getAttribute("alt");
  act(() => {
    vi.advanceTimersByTime(4999);
  });
  expect(screen.getByRole("img").getAttribute("alt")).toBe(first);
  act(() => {
    vi.advanceTimersByTime(1);
  });
  const second = screen.getByRole("img").getAttribute("alt");
  expect(second).not.toBe(first);
  fireEvent.click(screen.getByRole("button", { name: "Pause slideshow" }));
  act(() => {
    vi.advanceTimersByTime(10000);
  });
  expect(screen.getByRole("img").getAttribute("alt")).toBe(second);
  fireEvent.click(screen.getByRole("button", { name: "Next photograph" }));
  expect(screen.getByRole("img").getAttribute("alt")).not.toBe(second);
});

it("handles zero and one photo and leaves autoplay off for reduced motion", () => {
  motion(true);
  vi.useFakeTimers();
  const view = render(<AdvertisingSlideshow slides={[]} />);
  expect(screen.queryByRole("img")).toBeNull();
  view.rerender(<AdvertisingSlideshow slides={slides.slice(0, 1)} />);
  expect(screen.getByRole("img", { name: "One" })).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
  view.rerender(<AdvertisingSlideshow slides={slides} />);
  act(() => {
    vi.advanceTimersByTime(10000);
  });
  expect(screen.getByRole("img", { name: "One" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Next photograph" })).toBeTruthy();
});
