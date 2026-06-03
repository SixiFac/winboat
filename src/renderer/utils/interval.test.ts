import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { setIntervalImmediately } from "./interval";

describe("setIntervalImmediately", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("invokes the function immediately on call", () => {
        const fn = vi.fn();
        const id = setIntervalImmediately(fn, 1000);
        expect(fn).toHaveBeenCalledOnce();
        clearInterval(id);
    });

    it("continues to invoke the function at the specified interval", () => {
        const fn = vi.fn();
        const id = setIntervalImmediately(fn, 500);

        expect(fn).toHaveBeenCalledTimes(1); // immediate call

        vi.advanceTimersByTime(500);
        expect(fn).toHaveBeenCalledTimes(2);

        vi.advanceTimersByTime(500);
        expect(fn).toHaveBeenCalledTimes(3);

        clearInterval(id);
    });

    it("returns a timer id that can be used to clear the interval", () => {
        const fn = vi.fn();
        const id = setIntervalImmediately(fn, 500);
        clearInterval(id);

        vi.advanceTimersByTime(1500);
        // Only the immediate call should have happened
        expect(fn).toHaveBeenCalledOnce();
    });
});
