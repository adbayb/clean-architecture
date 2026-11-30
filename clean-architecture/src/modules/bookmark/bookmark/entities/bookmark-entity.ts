import {
	Guard,
	createEntityFactory,
	createIdValueObject,
	success,
} from "../../../../shared/entities";
import type {
	Entity,
	EntityGatewayBoundary,
	IdValueObject,
	Result,
} from "../../../../shared/entities";

/**
 * A bookmark is identified by the identifier of the bookmarked product: a product can be bookmarked
 * at most once.
 */
export type BookmarkEntity = Entity<{
	id: IdValueObject;
	title: string;
}>;

export type BookmarkEntityFactoryInput = {
	id: string;
	title: string;
};

export type BookmarkEntityGatewayBoundary = EntityGatewayBoundary<{
	create: (entity: BookmarkEntity) => Promise<Result<BookmarkEntity>>;
	getMany: () => Promise<Result<BookmarkEntity>[]>;
	remove: (id: string) => Promise<Result<boolean>>;
	toEntity: (input: BookmarkEntityFactoryInput) => Result<BookmarkEntity>;
}>;

export const createBookmarkEntity = createEntityFactory<BookmarkEntity, BookmarkEntityFactoryInput>(
	(helpers, { id, title }) => {
		const failedGuard = Guard.against(
			Guard.mustBeNonEmptyString(id),
			Guard.mustBeNonEmptyString(title),
			Guard.mustBeLessThanCharacters(title, 280),
		);

		if (failedGuard) {
			return failedGuard;
		}

		const entity: BookmarkEntity = {
			id: createIdValueObject(id),
			title,
			isEqualTo(input) {
				return helpers.isEqualTo(entity, input);
			},
		};

		return success(entity);
	},
);
