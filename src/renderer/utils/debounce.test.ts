import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { debounce } from "./debounce";

describe("debounce", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("delays execution until the timeout elapses", () => {
        const fn = vi.fn();
        const debounced = debounce(fn, 200);

        debounced();
        expect(fn).not.toHaveBeenCalled();

        vi.advanceTimersByTime(200);
        expect(fn).toHaveBeenCalledOnce();
    });

    it("resets the timer on subsequent calls", () => {
        const fn = vi.fn();
        const debounced = debounce(fn, 200);

        debounced();
        vi.advanceTimersByTime(100);
        debounced(); // restart timer
        vi.advanceTimersByTime(100);
        expect(fn).not.toHaveBeenCalled();

        vi.advanceTimersByTime(100);
        expect(fn).toHaveBeenCalledOnce();
    });

    it("uses a default timeout of 300ms when none is given", () => {
        const fn = vi.fn();
        const debounced = debounce(fn);

        debounced();
        vi.advanceTimersByTime(299);
        expect(fn).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1);
        expect(fn).toHaveBeenCalledOnce();
    });

    it("passes arguments to the debounced function", () => {
        const fn = vi.fn();
        const debounced = debounce(fn, 100);

        debounced("a", 42);
        vi.advanceTimersByTime(100);
        expect(fn).toHaveBeenCalledWith("a", 42);
    });
});
