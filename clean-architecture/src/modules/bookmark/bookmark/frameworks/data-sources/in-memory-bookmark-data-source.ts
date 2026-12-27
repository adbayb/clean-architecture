/* oxlint-disable typescript/require-await -- In-memory implementation of an asynchronous contract. */
import { success } from "../../../../../shared/entities";
import type { BookmarkDataSourceBoundary } from "../../adapters/bookmark-entity-gateway";

type BookmarkRecord = { id: string; title: string };

export class InMemoryBookmarkDataSource implements BookmarkDataSourceBoundary {
	private readonly listeners = new Set<() => void>();

	private records: readonly BookmarkRecord[] = [];

	public async create({ id, title }: BookmarkRecord) {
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

	public async delete(id: string) {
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

	public async read(id: string) {
		const record = this.records.find((item) => {
			return item.id === id;
		});

		return success(record);
	}

	public async readMany() {
		return this.records.map((record) => {
			return success(record);
		});
	}

	/**
	 * @param listener - The function called after each change.
	 * @returns The function removing the listener.
	 */
	public subscribe(listener: () => void) {
		this.listeners.add(listener);

		return () => {
			this.listeners.delete(listener);
		};
	}

	private notify() {
		this.listeners.forEach((listener) => {
			listener();
		});
	}
}
