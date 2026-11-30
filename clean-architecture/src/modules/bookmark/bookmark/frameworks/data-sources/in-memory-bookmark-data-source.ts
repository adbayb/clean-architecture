/* oxlint-disable typescript/require-await -- In-memory implementation of an asynchronous contract. */
import { failure, success } from "../../../../../shared/entities";
import type { BookmarkDataSourceBoundary } from "../../adapters/bookmark-entity-gateway";

export type InMemoryBookmarkDataSource = BookmarkDataSourceBoundary & {
	subscribe: (listener: () => void) => () => void;
};

type BookmarkRecord = { id: string; title: string };

export const createInMemoryBookmarkDataSource = (): InMemoryBookmarkDataSource => {
	let records: readonly BookmarkRecord[] = [];
	const listeners = new Set<() => void>();

	const notify = () => {
		listeners.forEach((listener) => {
			listener();
		});
	};

	return {
		async create({ id, title }) {
			if (id === undefined || title === undefined) {
				return failure(new TypeError("A bookmark requires an `id` and a `title`."));
			}

			const existing = records.find((record) => {
				return record.id === id;
			});

			if (existing) {
				return success(existing);
			}

			const record = { id, title };

			records = [...records, record];
			notify();

			return success(record);
		},
		async delete(id) {
			const remaining = records.filter((record) => {
				return record.id !== id;
			});

			if (remaining.length === records.length) {
				return success(false);
			}

			records = remaining;
			notify();

			return success(true);
		},
		async read(id) {
			const record = records.find((current) => {
				return current.id === id;
			});

			if (!record) {
				return failure(new Error(`The bookmark \`${id}\` does not exist.`));
			}

			return success(record);
		},
		async readMany() {
			return success([...records]);
		},
		subscribe(listener) {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
		toDto({ id, title }: BookmarkRecord) {
			return { id, title };
		},
	};
};
