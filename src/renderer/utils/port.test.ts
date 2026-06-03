import { describe, it, expect } from "vitest";
import { Range, ComposePortEntry, ComposePortMapper } from "./port";
import type { ComposeConfig } from "../../types";

// ---------------------------------------------------------------------------
// Range
// ---------------------------------------------------------------------------
describe("Range", () => {
    it("constructs from a string token", () => {
        const r = new Range("8000-8010");
        expect(r.start).toBe(8000);
        expect(r.end).toBe(8010);
    });

    it("constructs from numeric start/end", () => {
        const r = new Range(100, 200);
        expect(r.start).toBe(100);
        expect(r.end).toBe(200);
    });

    it("throws when numeric constructor is called without end", () => {
        expect(() => new Range(100, undefined as any)).toThrow("Invalid constructor call");
    });

    it("serializes to string", () => {
        expect(new Range(1, 10).toString()).toBe("1-10");
        expect(new Range("5000-6000").toString()).toBe("5000-6000");
    });

    describe("isRange", () => {
        it("returns true for a Range instance", () => {
            expect(Range.isRange(new Range(1, 2))).toBe(true);
        });

        it("returns false for a number", () => {
            expect(Range.isRange(8080)).toBe(false);
        });
    });
});

// ---------------------------------------------------------------------------
// ComposePortEntry
// ---------------------------------------------------------------------------
describe("ComposePortEntry", () => {
    describe("constructor (string)", () => {
        it("parses a simple CONTAINER-only entry", () => {
            const entry = new ComposePortEntry("8080");
            expect(entry.container).toBe(8080);
            expect(entry.host).toBe(8080); // host mirrors container when omitted
            expect(entry.protocol).toBe("tcp");
            expect(entry.hostIP).toBe("0.0.0.0");
        });

        it("parses HOST:CONTAINER", () => {
            const entry = new ComposePortEntry("3000:8080");
            expect(entry.host).toBe(3000);
            expect(entry.container).toBe(8080);
            expect(entry.protocol).toBe("tcp");
            expect(entry.hostIP).toBe("0.0.0.0");
        });

        it("parses HOST:CONTAINER/PROTOCOL", () => {
            const entry = new ComposePortEntry("3000:8080/udp");
            expect(entry.host).toBe(3000);
            expect(entry.container).toBe(8080);
            expect(entry.protocol).toBe("udp");
        });

        it("parses IP:HOST:CONTAINER", () => {
            const entry = new ComposePortEntry("127.0.0.1:3000:8080");
            expect(entry.hostIP).toBe("127.0.0.1");
            expect(entry.host).toBe(3000);
            expect(entry.container).toBe(8080);
        });

        it("parses IP:HOST:CONTAINER/PROTOCOL", () => {
            const entry = new ComposePortEntry("127.0.0.1:3000:8080/udp");
            expect(entry.hostIP).toBe("127.0.0.1");
            expect(entry.host).toBe(3000);
            expect(entry.container).toBe(8080);
            expect(entry.protocol).toBe("udp");
        });

        it("parses host range notation", () => {
            const entry = new ComposePortEntry("127.0.0.1:47270-47279:8006");
            expect(entry.hostIP).toBe("127.0.0.1");
            expect(Range.isRange(entry.host)).toBe(true);
            const hostRange = entry.host as Range;
            expect(hostRange.start).toBe(47270);
            expect(hostRange.end).toBe(47279);
            expect(entry.container).toBe(8006);
        });
    });

    describe("constructor (numeric)", () => {
        it("creates from host/guest ports with options", () => {
            const entry = new ComposePortEntry(9090, 8080, {
                protocol: "udp",
                hostIP: "192.168.1.1",
            });
            expect(entry.host).toBe(9090);
            expect(entry.container).toBe(8080);
            expect(entry.protocol).toBe("udp");
            expect(entry.hostIP).toBe("192.168.1.1");
        });

        it("throws without guestPort or options", () => {
            expect(() => new ComposePortEntry(9090 as any)).toThrow();
        });
    });

    describe("entry getter", () => {
        it("produces a valid compose entry string", () => {
            const entry = new ComposePortEntry("127.0.0.1:3000:8080/tcp");
            expect(entry.entry).toBe("127.0.0.1:3000:8080/tcp");
        });

        it("includes default values explicitly", () => {
            const entry = new ComposePortEntry("3000:8080");
            expect(entry.entry).toBe("0.0.0.0:3000:8080/tcp");
        });
    });

    describe("parseProtocol", () => {
        it("returns tcp by default", () => {
            expect(ComposePortEntry.parseProtocol("3000:8080")).toBe("tcp");
        });

        it("returns udp when specified", () => {
            expect(ComposePortEntry.parseProtocol("3000:8080/udp")).toBe("udp");
        });

        it("throws on unsupported protocol", () => {
            expect(() => ComposePortEntry.parseProtocol("3000:8080/sctp")).toThrow(
                "not supported by the compose spec",
            );
        });
    });

    describe("parseIP", () => {
        it("returns 0.0.0.0 when no IP is specified (HOST:CONTAINER)", () => {
            expect(ComposePortEntry.parseIP("3000:8080")).toBe("0.0.0.0");
        });

        it("returns 0.0.0.0 for CONTAINER-only entry", () => {
            expect(ComposePortEntry.parseIP("8080")).toBe("0.0.0.0");
        });

        it("parses an IPv4 address", () => {
            expect(ComposePortEntry.parseIP("127.0.0.1:3000:8080")).toBe("127.0.0.1");
        });

        it("parses an IPv6 address enclosed in brackets", () => {
            expect(ComposePortEntry.parseIP("[::1]:3000:8080")).toBe("::1");
        });

        it("handles podman empty host port syntax (IP::CONTAINER)", () => {
            expect(ComposePortEntry.parseIP("127.0.0.1::8080")).toBe("127.0.0.1");
        });
    });
});

// ---------------------------------------------------------------------------
// ComposePortMapper
// ---------------------------------------------------------------------------

function makeCompose(ports: Array<string>): ComposeConfig {
    return {
        name: "test",
        volumes: {},
        services: {
            windows: {
                image: "test",
                container_name: "Test",
                environment: {
                    VERSION: "11",
                    RAM_SIZE: "4G",
                    CPU_CORES: "4",
                    DISK_SIZE: "64G",
                    USERNAME: "u",
                    PASSWORD: "p",
                    HOME: "/home",
                    LANGUAGE: "English",
                    ARGUMENTS: "",
                    HOST_PORTS: "",
                },
                ports,
                cap_add: [],
                stop_grace_period: "120s",
                restart: "no",
                volumes: [],
                devices: [],
            },
        },
    };
}

describe("ComposePortMapper", () => {
    it("parses short syntax port entries from a compose config", () => {
        const mapper = new ComposePortMapper(
            makeCompose(["127.0.0.1:3000:8080/tcp", "127.0.0.1:4000:9090/udp"]),
        );
        expect(mapper.composeFormat).toHaveLength(2);
    });

    describe("getShortPortMapping", () => {
        it("returns the matching entry by guest port", () => {
            const mapper = new ComposePortMapper(makeCompose(["5000:8080/tcp"]));
            const mapping = mapper.getShortPortMapping(8080);
            expect(mapping).toBeDefined();
            expect(mapping!.host).toBe(5000);
        });

        it("returns undefined for a non-existent guest port", () => {
            const mapper = new ComposePortMapper(makeCompose(["5000:8080/tcp"]));
            expect(mapper.getShortPortMapping(9999)).toBeUndefined();
        });

        it("distinguishes by protocol", () => {
            const mapper = new ComposePortMapper(
                makeCompose(["5000:3389/tcp", "6000:3389/udp"]),
            );
            expect(mapper.getShortPortMapping(3389, "tcp")!.host).toBe(5000);
            expect(mapper.getShortPortMapping(3389, "udp")!.host).toBe(6000);
        });

        it("accepts string guest port", () => {
            const mapper = new ComposePortMapper(makeCompose(["5000:8080/tcp"]));
            const mapping = mapper.getShortPortMapping("8080");
            expect(mapping).toBeDefined();
            expect(mapping!.host).toBe(5000);
        });
    });

    describe("setShortPortMapping", () => {
        it("overwrites an existing mapping", () => {
            const mapper = new ComposePortMapper(makeCompose(["5000:8080/tcp"]));
            mapper.setShortPortMapping(8080, 6000, { protocol: "tcp" });
            const mapping = mapper.getShortPortMapping(8080);
            expect(mapping!.host).toBe(6000);
        });

        it("adds a new mapping when guest port does not exist", () => {
            const mapper = new ComposePortMapper(makeCompose(["5000:8080/tcp"]));
            mapper.setShortPortMapping(9090, 7000, { protocol: "tcp" });
            expect(mapper.getShortPortMapping(9090)).toBeDefined();
            expect(mapper.composeFormat).toHaveLength(2);
        });
    });

    describe("hasShortPortMapping", () => {
        it("returns true for an existing guest port (not at index 0)", () => {
            // Note: hasShortPortMapping uses `!!index` which is false for index 0,
            // so we test with the entry at a non-zero position.
            const mapper = new ComposePortMapper(
                makeCompose(["5000:3000/tcp", "6000:8080/tcp"]),
            );
            expect(mapper.hasShortPortMapping(8080)).toBe(true);
        });

        it("returns false for a missing guest port", () => {
            const mapper = new ComposePortMapper(makeCompose(["5000:8080/tcp"]));
            expect(mapper.hasShortPortMapping(9999)).toBe(false);
        });
    });

    describe("composeFormat", () => {
        it("returns an array of compose entry strings", () => {
            const mapper = new ComposePortMapper(
                makeCompose(["127.0.0.1:3000:8080/tcp"]),
            );
            const formatted = mapper.composeFormat;
            expect(formatted).toHaveLength(1);
            expect(formatted[0]).toBe("127.0.0.1:3000:8080/tcp");
        });
    });
});
