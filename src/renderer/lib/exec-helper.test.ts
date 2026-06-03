import { describe, it, expect } from "vitest";
import { stringifyExecFile, concatEnv } from "./exec-helper";

describe("stringifyExecFile", () => {
    it("joins file and args with double-space separator", () => {
        expect(stringifyExecFile("docker", ["compose", "up"])).toBe("docker  compose  up");
    });

    it("escapes special characters in arguments", () => {
        const result = stringifyExecFile("echo", ["hello world"]);
        expect(result).toContain("hello\\ world");
    });

    it("handles empty args array", () => {
        expect(stringifyExecFile("ls", [])).toBe("ls");
    });

    it("does not escape safe characters (alphanumeric, comma, dot, etc.)", () => {
        const result = stringifyExecFile("cmd", ["file.txt"]);
        expect(result).toBe("cmd  file.txt");
    });

    it("escapes a variety of unsafe characters", () => {
        const result = stringifyExecFile("cmd", ["a=b"]);
        expect(result).toContain("\\=");
    });
});

describe("concatEnv", () => {
    it("merges b into a and returns a", () => {
        const a: Record<string, string> = { FOO: "1" };
        const b: Record<string, string> = { BAR: "2" };
        const result = concatEnv(a, b);
        expect(result).toBe(a);
        expect(result).toEqual({ FOO: "1", BAR: "2" });
    });

    it("overwrites existing keys in a with values from b", () => {
        const a = { KEY: "old" };
        const b = { KEY: "new" };
        concatEnv(a, b);
        expect(a.KEY).toBe("new");
    });

    it("returns a unchanged when b is undefined", () => {
        const a = { X: "1" };
        const result = concatEnv(a, undefined);
        expect(result).toEqual({ X: "1" });
    });

    it("handles empty objects", () => {
        expect(concatEnv({}, {})).toEqual({});
    });
});
