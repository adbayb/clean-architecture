import { afterEach, describe, expect, test, vi } from "vitest";
import { NetworkDataSource } from ".";
import { success } from "../../entities";

class TestDataSource extends NetworkDataSource<unknown> {
	public readonly api = this.client;

	protected toDto(input: unknown) {
		return success(input);
	}
}

const create = (baseUrl: `https://${string}/` = "https://api.test/") => {
	return new TestDataSource(baseUrl).api;
};

describe(NetworkDataSource, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test.each([
		["get", "GET"],
		["delete", "DELETE"],
	] as const)(
		"should send %s requests with a joined url and bearer token",
		async (name, method) => {
			const fetchMock = vi.fn().mockResolvedValue(Response.json({ a: 1 }));

			vi.stubGlobal("fetch", fetchMock);

			const result = await create()[name]("/items", { token: "secret" });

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
		const fetchMock = vi.fn().mockResolvedValue(Response.json({}));

		vi.stubGlobal("fetch", fetchMock);
		await create()[name]("/items", { body: { a: 1 } });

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

		const result = await create().get("/items");

		expect(result.type).toBe("failure");
		expect((result as { payload: Error }).payload.message).toContain("`404`");
	});

	test("should fail on a rejected request", async () => {
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

		const result = await create().get("/items");

		expect(result.type).toBe("failure");
		expect((result as { payload: Error }).payload.message).toContain("offline");
	});

	test("should succeed on a successful response without a body", async () => {
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(undefined, { status: 204 })));

		await expect(create().delete("/items")).resolves.toStrictEqual({
			payload: undefined,
			type: "success",
		});
	});

	test("should fail on a body that is not JSON", async () => {
		vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>")));

		await expect(create().get("/items")).resolves.toMatchObject({
			payload: { code: "unavailable" },
			type: "failure",
		});
	});
});
