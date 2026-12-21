import { describe, expect, expectTypeOf, test, vi } from "vitest";
import { Controller, EntityGateway, Presenter } from ".";
import type { DataSourceBoundary, ViewModel } from ".";
import { failure, success } from "../entities";
import type { UseCaseInputBoundary, UseCaseOutputData } from "../use-cases";

type InputData = { id: string };

type Model = ViewModel<string>;

type OutputData = UseCaseOutputData<string>;

type TestDataSource = DataSourceBoundary<{ id: string }>;

class TestController extends Controller<InputData> {
	public async execute(input: InputData) {
		await this.useCase.execute(input);
	}
}

class TestEntityGateway extends EntityGateway<TestDataSource> {
	public async readMany() {
		return this.dataSource.readMany();
	}

	public toEntity() {
		return failure(new Error("Not mapped in this test."));
	}
}

class TestPresenter extends Presenter<OutputData, Model> {
	public display(input: OutputData) {
		this.onViewModelChange(input.type === "failure" ? { payload: "", type: "failure" } : input);
	}
}

describe("adapters base classes", () => {
	test("should inject the use case input boundary into a controller", async () => {
		const execute = vi.fn<(input: InputData) => Promise<void>>();

		await new TestController({ execute }).execute({ id: "1" });
		expect(execute).toHaveBeenCalledExactlyOnceWith({ id: "1" });
	});

	test("should release what the use case keeps alive on dispose", () => {
		const dispose = vi.fn<() => void>();

		new TestController({ dispose, execute: vi.fn() }).dispose();
		expect(dispose).toHaveBeenCalledExactlyOnceWith();

		expect(() => {
			new TestController({ execute: vi.fn() }).dispose();
		}).not.toThrow();
	});

	test("should inject the view model change handler into a presenter", () => {
		const onViewModelChange = vi.fn<(input: Model) => void>();

		new TestPresenter(onViewModelChange).display({ payload: "Coffee", type: "success" });

		expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith({
			payload: "Coffee",
			type: "success",
		});
	});

	test("should inject the data source into an entity gateway", async () => {
		const dataSource = {
			readMany: vi.fn().mockResolvedValue(success([{ id: "1" }])),
		} as unknown as TestDataSource;

		await expect(new TestEntityGateway(dataSource).readMany()).resolves.toStrictEqual(
			success([{ id: "1" }]),
		);
	});

	test("should subscribe through an observable data source and ignore the others", () => {
		const unsubscribe = vi.fn<() => void>();
		const listener = vi.fn<() => void>();
		const subscribe = vi.fn().mockReturnValue(unsubscribe);
		const observable = new TestEntityGateway({ subscribe } as unknown as TestDataSource);

		expect(observable.subscribe(listener)).toBe(unsubscribe);
		expect(subscribe).toHaveBeenCalledExactlyOnceWith(listener);

		const unsubscribeNothing = new TestEntityGateway({} as unknown as TestDataSource).subscribe(
			listener,
		);

		expect(() => {
			unsubscribeNothing();
		}).not.toThrow();

		expect(listener).not.toHaveBeenCalled();
	});

	test("should fix the constructor of each building block to its contract", () => {
		expectTypeOf(TestController).constructorParameters.toEqualTypeOf<
			[UseCaseInputBoundary<InputData>]
		>();

		expectTypeOf(TestPresenter).constructorParameters.toEqualTypeOf<[(input: Model) => void]>();
		expectTypeOf(TestEntityGateway).constructorParameters.toEqualTypeOf<[TestDataSource]>();
	});
});
