import { describe, it, expect } from "vitest";
import { MessageBus } from "./bus";

describe("MessageBus", () => {
    it("resolves a waitFor promise when send is called on the same channel", async () => {
        const bus = new MessageBus();
        const promise = bus.waitFor<string>("test");

        bus.send("test", "hello");
        await expect(promise).resolves.toBe("hello");
    });

    it("does not resolve waitFor if send is on a different channel", async () => {
        const bus = new MessageBus();
        let resolved = false;
        bus.waitFor("chan-a").then(() => {
            resolved = true;
        });

        bus.send("chan-b", "data");
        // Give microtask a chance to run
        await Promise.resolve();
        expect(resolved).toBe(false);
    });

    it("removes the resolver after send so subsequent sends are no-ops", async () => {
        const bus = new MessageBus();
        const promise = bus.waitFor<number>("ch");
        bus.send("ch", 1);
        bus.send("ch", 2); // should be a no-op

        await expect(promise).resolves.toBe(1);
    });

    it("supports different data types", async () => {
        const bus = new MessageBus();
        const p1 = bus.waitFor<{ x: number }>("obj");
        bus.send("obj", { x: 42 });
        await expect(p1).resolves.toEqual({ x: 42 });

        const p2 = bus.waitFor<boolean>("bool");
        bus.send("bool", true);
        await expect(p2).resolves.toBe(true);
    });

    it("handles multiple independent channels", async () => {
        const bus = new MessageBus();
        const pA = bus.waitFor<string>("a");
        const pB = bus.waitFor<string>("b");

        bus.send("b", "B");
        bus.send("a", "A");

        await expect(pA).resolves.toBe("A");
        await expect(pB).resolves.toBe("B");
    });

    it("overwrites a previous waitFor on the same channel", async () => {
        const bus = new MessageBus();
        let firstResolved = false;
        bus.waitFor("ch").then(() => {
            firstResolved = true;
        });
        const second = bus.waitFor<string>("ch");

        bus.send("ch", "val");
        await Promise.resolve();
        // The first waitFor was overwritten, so it should NOT have resolved
        expect(firstResolved).toBe(false);
        await expect(second).resolves.toBe("val");
    });
});
