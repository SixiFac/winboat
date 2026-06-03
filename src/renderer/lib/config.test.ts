import { describe, it, expect, vi } from "vitest";

// Mock the electron-dependent modules before importing config
vi.mock("@electron/remote", () => ({}));
vi.mock("./winboat", () => ({ logger: { info: vi.fn(), error: vi.fn(), warn: vi.fn() } }));

const { WinboatVersion, MultiMonitorMode } = await import("./config");

describe("WinboatVersion", () => {
    it("parses a standard version string", () => {
        const v = new WinboatVersion("0.9.0");
        expect(v.generation).toBe(0);
        expect(v.major).toBe(9);
        expect(v.minor).toBe(0);
        expect(v.alpha).toBe(false);
    });

    it("parses an alpha version string", () => {
        const v = new WinboatVersion("1.2.3-alpha");
        expect(v.generation).toBe(1);
        expect(v.major).toBe(2);
        expect(v.minor).toBe(3);
        expect(v.alpha).toBe(true);
    });

    it("handles non-alpha pre-release tags", () => {
        const v = new WinboatVersion("2.0.1-beta");
        expect(v.alpha).toBe(false);
    });

    it("stores the raw versionToken", () => {
        const v = new WinboatVersion("0.9.0");
        expect(v.versionToken).toBe("0.9.0");
    });

    it("toString returns the versionToken", () => {
        const v = new WinboatVersion("1.0.0-alpha");
        expect(v.toString()).toBe("1.0.0-alpha");
    });

    it("toJSON returns the versionToken", () => {
        const v = new WinboatVersion("0.9.0");
        expect(v.toJSON()).toBe("0.9.0");
        expect(JSON.stringify(v)).toBe('"0.9.0"');
    });

    it("throws on an invalid version format", () => {
        expect(() => new WinboatVersion("abc.def.ghi")).toThrow("Invalid winboat version format");
    });

    it("sets minor to undefined when version has fewer than 3 parts", () => {
        const v = new WinboatVersion("1.2");
        expect(v.generation).toBe(1);
        expect(v.major).toBe(2);
        expect(v.minor).toBeUndefined();
    });
});

describe("MultiMonitorMode", () => {
    it("has the expected values", () => {
        expect(MultiMonitorMode.None).toBe("None");
        expect(MultiMonitorMode.MultiMon).toBe("MultiMon");
        expect(MultiMonitorMode.Span).toBe("Span");
    });
});
