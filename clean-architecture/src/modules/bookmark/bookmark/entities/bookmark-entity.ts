import { Entity, Guard, IdValueObject, success } from "../../../../shared/entities";
import type { EntityGatewayBoundary, Result } from "../../../../shared/entities";

export type BookmarkEntityGatewayBoundary = EntityGatewayBoundary<{
	create: (entity: BookmarkEntity) => Promise<Result<BookmarkEntity>>;
	getMany: () => Promise<Result<BookmarkEntity>[]>;
	remove: (id: string) => Promise<Result<boolean>>;
	toEntity: (input: BookmarkEntityInput) => Result<BookmarkEntity>;
}>;

export type BookmarkEntityInput = {
	id: string;
	title: string;
};

/**
 * A bookmark is identified by the identifier of the bookmarked product: a product can be bookmarked
 * at most once.
 */
export class BookmarkEntity extends Entity {
	public readonly id: IdValueObject;

	public readonly title: string;

	private constructor(id: IdValueObject, title: string) {
		super();
		this.id = id;
		this.title = title;
	}

	public static create({ id, title }: BookmarkEntityInput): Result<BookmarkEntity> {
		const failedGuard = Guard.against(
			Guard.mustBeNonEmptyString(id),
			Guard.mustBeNonEmptyString(title),
			Guard.mustBeLessThanCharacters(title, 280),
		);

		if (failedGuard) {
			return failedGuard;
		}

		return success(new BookmarkEntity(IdValueObject.create(id), title));
	}
}
