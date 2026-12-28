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
			const fetchMock = vi.fn().mockResolvedValue({
				json: vi.fn().mockResolvedValue({ a: 1 }),
				ok: true,
			});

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
		const fetchMock = vi.fn().mockResolvedValue({
			json: vi.fn().mockResolvedValue({}),
			ok: true,
		});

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

	test.each([204, 205])("should accept an empty %i response", async (status) => {
		const json = vi.fn();

		vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json, ok: true, status }));
		await expect(create().delete("/items")).resolves.toStrictEqual(success(undefined));
		expect(json).not.toHaveBeenCalled();
	});

	test("should reject malformed JSON in a successful response", async () => {
		const json = vi.fn().mockRejectedValue(new SyntaxError("invalid JSON"));

		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				json,
				ok: true,
				status: 200,
			}),
		);

		const result = await create().get("/items");

		expect(result.type).toBe("failure");
	});

	test("should fail on a rejected request", async () => {
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

		const result = await create().get("/items");

		expect(result.type).toBe("failure");
		expect((result as { payload: Error }).payload.message).toContain("offline");
	});
});
