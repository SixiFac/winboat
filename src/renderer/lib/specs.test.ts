import { describe, it, expect } from "vitest";
import { satisfiesPrequisites, defaultSpecs } from "./specs";
import type { Specs } from "../../types";

function makeSpecs(overrides: Partial<Specs> = {}): Specs {
    return {
        cpuCores: 4,
        ramGB: 8,
        kvmEnabled: true,
        freeRDP3Installed: true,
        ...overrides,
    };
}

describe("satisfiesPrequisites", () => {
    it("returns true when all prerequisites are met", () => {
        const containerSpecs = { dockerInstalled: true, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs(), containerSpecs)).toBe(true);
    });

    it("returns false when containerSpecs is undefined", () => {
        expect(satisfiesPrequisites(makeSpecs())).toBeFalsy();
    });

    it("returns false when a container spec value is false", () => {
        const containerSpecs = { dockerInstalled: false, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs(), containerSpecs)).toBeFalsy();
    });

    it("returns false when freeRDP is not installed", () => {
        const containerSpecs = { dockerInstalled: true, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs({ freeRDP3Installed: false }), containerSpecs)).toBeFalsy();
    });

    it("returns false when KVM is not enabled", () => {
        const containerSpecs = { dockerInstalled: true, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs({ kvmEnabled: false }), containerSpecs)).toBeFalsy();
    });

    it("returns false when RAM is below 4 GB", () => {
        const containerSpecs = { dockerInstalled: true, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs({ ramGB: 3 }), containerSpecs)).toBeFalsy();
    });

    it("returns true when RAM is exactly 4 GB", () => {
        const containerSpecs = { dockerInstalled: true, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs({ ramGB: 4 }), containerSpecs)).toBeTruthy();
    });

    it("returns false when CPU cores are below 2", () => {
        const containerSpecs = { dockerInstalled: true, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs({ cpuCores: 1 }), containerSpecs)).toBeFalsy();
    });

    it("returns true when CPU cores are exactly 2", () => {
        const containerSpecs = { dockerInstalled: true, dockerComposeInstalled: true, dockerIsRunning: true, dockerIsInUserGroups: true };
        expect(satisfiesPrequisites(makeSpecs({ cpuCores: 2 }), containerSpecs)).toBeTruthy();
    });
});

describe("defaultSpecs", () => {
    it("has sensible zero/false defaults", () => {
        expect(defaultSpecs).toEqual({
            cpuCores: 0,
            ramGB: 0,
            kvmEnabled: false,
            freeRDP3Installed: false,
        });
    });
});
