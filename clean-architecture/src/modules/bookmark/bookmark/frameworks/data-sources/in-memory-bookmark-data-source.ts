/* oxlint-disable typescript/require-await -- In-memory implementation of an asynchronous contract. */
import { failure, success } from "../../../../../shared/entities";
import type { BookmarkDataSourceBoundary } from "../../adapters/bookmark-entity-gateway";

type BookmarkRecord = { id: string; title: string };

export class InMemoryBookmarkDataSource implements BookmarkDataSourceBoundary {
	private readonly listeners = new Set<() => void>();

	private records: readonly BookmarkRecord[] = [];

	public async create({ id, title }: Partial<BookmarkRecord>) {
		if (id === undefined || title === undefined) {
			return failure(new TypeError("A bookmark requires an `id` and a `title`."));
		}

		const existing = this.records.find((record) => {
			return record.id === id;
		});

		if (existing) {
			return success(existing);
		}

		const record = { id, title };

		this.records = [...this.records, record];
		this.notify();

		return success(record);
	}

	public async delete(id: number | string) {
		const remaining = this.records.filter((record) => {
			return record.id !== id;
		});

		if (remaining.length === this.records.length) {
			return success(false);
		}

		this.records = remaining;
		this.notify();

		return success(true);
	}

	public async read(id: number | string) {
		const record = this.records.find((current) => {
			return current.id === id;
		});

		if (!record) {
			return failure(new Error(`The bookmark \`${id}\` does not exist.`));
		}

		return success(record);
	}

	public async readMany() {
		return success([...this.records]);
	}

	/**
	 * An arrow property: it is handed over to React context without losing its `this`.
	 *
	 * @param listener - The function called after each change.
	 * @returns The function removing the listener.
	 */
	public readonly subscribe = (listener: () => void) => {
		this.listeners.add(listener);

		return () => {
			this.listeners.delete(listener);
		};
	};

	public toDto({ id, title }: BookmarkRecord) {
		return { id, title };
	}

	private notify() {
		this.listeners.forEach((listener) => {
			listener();
		});
	}
}
