import { describe, expect, test, vi } from "vitest";
import { failure, success, unwrap } from "../../../../shared";
import type { Result } from "../../../../shared";
import { createBookmarkEntity } from "../../bookmark/entities";
import type { BookmarkEntity, BookmarkEntityGatewayBoundary } from "../../bookmark/entities";
import { createAddBookmarkInteractor } from "./add-bookmark-use-case";

const createGateway = (createResult?: Result<BookmarkEntity>) => {
	const entity = unwrap(createBookmarkEntity({ id: "1", title: "Tea" }));

	return {
		create: vi.fn().mockResolvedValue(createResult ?? success(entity)),
		toEntity: createBookmarkEntity,
	} as unknown as BookmarkEntityGatewayBoundary;
};

describe(createAddBookmarkInteractor, () => {
	test("should create the bookmark and present it", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		await createAddBookmarkInteractor(gateway, presenter).execute({ id: "1", title: "Tea" });

		expect(gateway.create).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ title: "Tea" }),
		);

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: { id: "1", title: "Tea" },
			type: "success",
		});
	});

	test("should present an invalid bookmark as a failure without creating it", async () => {
		const gateway = createGateway();
		const presenter = { display: vi.fn() };

		await createAddBookmarkInteractor(gateway, presenter).execute({ id: "1", title: "" });
		expect(gateway.create).not.toHaveBeenCalled();

		expect(presenter.display).toHaveBeenCalledWith(
			expect.objectContaining({ type: "failure" }),
		);
	});

	test("should present gateway failures", async () => {
		const error = new Error("Unavailable");
		const gateway = createGateway(failure(error));
		const presenter = { display: vi.fn() };

		await createAddBookmarkInteractor(gateway, presenter).execute({ id: "1", title: "Tea" });

		expect(presenter.display).toHaveBeenCalledExactlyOnceWith({
			payload: error,
			type: "failure",
		});
	});
});
