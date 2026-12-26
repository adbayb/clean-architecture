import { Entity, Guard, IdValueObject, success } from "../../../../shared/entities";
import type { EntityGatewayBoundary, Result } from "../../../../shared/entities";

export type BookmarkEntityGatewayBoundary = EntityGatewayBoundary<{
	create: (entity: BookmarkEntity) => Promise<Result<BookmarkEntity>>;
	getMany: () => Promise<Result<BookmarkEntity>[]>;
	remove: (id: string) => Promise<Result<boolean>>;
	/** Calls `listener` after each change and returns the function removing it. */
	subscribe: (listener: () => void) => () => void;
}>;

export type BookmarkEntityInput = {
	id: string;
	title: string;
};

type BookmarkEntityAttributes = {
	id: IdValueObject;
	title: string;
};

/**
 * A bookmark is identified by the identifier of the bookmarked product: a product can be bookmarked
 * at most once.
 */
export class BookmarkEntity extends Entity<BookmarkEntityAttributes> {
	public get title() {
		return this.attributes.title;
	}

	public static create({ id, title }: BookmarkEntityInput): Result<BookmarkEntity> {
		const failedGuard = Guard.against(
			Guard.mustBeNonEmptyString(title),
			Guard.mustBeLessThanCharacters(title, 280),
		);

		if (failedGuard) {
			return failedGuard;
		}

		const idValueObject = IdValueObject.create(id);

		if (idValueObject.type === "failure") {
			return idValueObject;
		}

		return success(new BookmarkEntity({ id: idValueObject.payload, title }));
	}
}
