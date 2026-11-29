import { describe, expect, test, vi } from "vitest";
import { failure, success } from "../../../../shared";
import type { Result } from "../../../../shared";
import type { BookmarkEntityGatewayBoundary } from "../../bookmark/entities";
import { createRemoveBookmarkInteractor } from "./remove-bookmark-use-case";

const createGateway = (result: Result<boolean>) => {
	return {
		remove: vi.fn().mockResolvedValue(result),
	} as unknown as BookmarkEntityGatewayBoundary;
};

describe(createRemoveBookmarkInteractor, () => {
	test("should remove the bookmark and present it", async () => {
		const gateway = createGateway(success(true));
		const presenter = { display: vi.fn() };

		await createRemoveBookmarkInteractor(gateway, presenter).execute({ id: "1" });
		expect(gateway.remove).toHaveBeenCalledExactlyOnceWith("1");

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { id: "1" },
			type: "success",
		});
	});

	test("should present a failure for a missing bookmark", async () => {
		const presenter = { display: vi.fn() };

		await createRemoveBookmarkInteractor(createGateway(success(false)), presenter).execute({
			id: "1",
		});

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ type: "failure" }),
		);
	});

	test("should present gateway failures", async () => {
		const error = new Error("Unavailable");
		const presenter = { display: vi.fn() };

		await createRemoveBookmarkInteractor(createGateway(failure(error)), presenter).execute({
			id: "1",
		});

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: error,
			type: "failure",
		});
	});
});
