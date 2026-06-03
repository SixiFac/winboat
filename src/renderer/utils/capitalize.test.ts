import { describe, it, expect } from "vitest";
import { capitalizeFirstLetter } from "./capitalize";

describe("capitalizeFirstLetter", () => {
    it("capitalizes the first letter of a lowercase string", () => {
        expect(capitalizeFirstLetter("hello")).toBe("Hello");
    });

    it("keeps an already-capitalized string unchanged", () => {
        expect(capitalizeFirstLetter("Hello")).toBe("Hello");
    });

    it("handles a single character", () => {
        expect(capitalizeFirstLetter("a")).toBe("A");
    });

    it("handles an empty string", () => {
        expect(capitalizeFirstLetter("")).toBe("");
    });

    it("does not affect non-alphabetic leading characters", () => {
        expect(capitalizeFirstLetter("123abc")).toBe("123abc");
    });

    it("capitalizes only the first letter, leaving the rest intact", () => {
        expect(capitalizeFirstLetter("hELLO wORLD")).toBe("HELLO wORLD");
    });
});
