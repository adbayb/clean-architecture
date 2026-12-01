import { afterEach, describe, expect, test, vi } from "vitest";
import { createNetworkDataSourceFactory } from ".";
import type { DataSourceBoundary } from "../../adapters";

const boundary = {} as DataSourceBoundary;

const create = (baseUrl: `https://${string}/` = "https://api.test/") => {
	return createNetworkDataSourceFactory<DataSourceBoundary, unknown>(baseUrl, () => {
		return boundary;
	})();
};

describe(createNetworkDataSourceFactory, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test("should expose the boundary and the client", () => {
		expect("client" in create()).toBe(true);
	});

	test.each([
		["get", "GET"],
		["delete", "DELETE"],
	] as const)(
		"should send %s requests with a joined url and bearer token",
		async (name, method) => {
			const fetchMock = vi.fn().mockResolvedValue({
				json: vi.fn().mockResolvedValue({ a: 1 }),
				ok: true,
			});

			vi.stubGlobal("fetch", fetchMock);

			const result = await create().client[name]("/items", { token: "secret" });

			expect(result).toStrictEqual({ payload: { a: 1 }, type: "success" });

			expect(fetchMock).toHaveBeenCalledExactlyOnceWith("https://api.test/items", {
				headers: { "Authorization": "Bearer secret", "Content-Type": "application/json" },
				method,
			});
		},
	);

	test.each([
		["post", "POST"],
		["put", "PUT"],
	] as const)("should serialize the body of %s requests", async (name, method) => {
		const fetchMock = vi.fn().mockResolvedValue({
			json: vi.fn().mockResolvedValue({}),
			ok: true,
		});

		vi.stubGlobal("fetch", fetchMock);
		await create().client[name]("/items", { body: { a: 1 } });

		expect(fetchMock).toHaveBeenCalledExactlyOnceWith("https://api.test/items", {
			body: '{"a":1}',
			headers: { "Content-Type": "application/json" },
			method,
		});
	});

	test("should fail on a non-successful response", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({ ok: false, status: 404, statusText: "Not Found" }),
		);

		const result = await create().client.get("/items");

		expect(result.type).toBe("failure");
		expect((result as { payload: Error }).payload.message).toContain("`404`");
	});

	test("should fail on a rejected request", async () => {
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

		const result = await create().client.get("/items");

		expect(result.type).toBe("failure");
		expect((result as { payload: Error }).payload.message).toContain("offline");
	});
});
