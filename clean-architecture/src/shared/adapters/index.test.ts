import { describe, expect, expectTypeOf, test, vi } from "vitest";
import { Controller, EntityGateway, Presenter } from ".";
import type { DataSourceBoundary, ViewModel } from ".";
import { DomainError, failure, success } from "../entities";
import type { UseCaseInputBoundary, UseCaseOutputData } from "../use-cases";

type InputData = { id: string };

type Model = ViewModel<string>;

type OutputData = UseCaseOutputData<string>;

type TestDataSource = DataSourceBoundary<{ id: string }, "readMany">;

class TestController extends Controller<InputData> {
	public async execute(input: InputData) {
		await this.useCase.execute(input);
	}
}

class TestEntityGateway extends EntityGateway<TestDataSource, { id: string }> {
	public async readMany() {
		return this.dataSource.readMany();
	}

	protected toEntity() {
		return failure(new DomainError("invalid", "Not mapped in this test."));
	}
}

class TestPresenter extends Presenter<OutputData, Model> {
	public display(input: OutputData) {
		this.onViewModelChange(
			input.type === "failure"
				? { payload: this.formatFailure(input.payload), type: "failure" }
				: input,
		);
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
			readMany: vi.fn().mockResolvedValue([success({ id: "1" })]),
		};

		await expect(new TestEntityGateway(dataSource).readMany()).resolves.toStrictEqual([
			success({ id: "1" }),
		]);
	});

	test.each(["invalid", "unavailable"] as const)(
		"should translate an %s failure without its technical message",
		(code) => {
			const onViewModelChange = vi.fn<(input: Model) => void>();

			new TestPresenter(onViewModelChange).display({
				payload: new DomainError(code, "https://internal.test"),
				type: "failure",
			});

			expect(onViewModelChange).toHaveBeenCalledExactlyOnceWith({
				payload: expect.not.stringContaining("internal") as string,
				type: "failure",
			});
		},
	);

	test("should fix the constructor of each building block to its contract", () => {
		expectTypeOf(TestController).constructorParameters.toEqualTypeOf<
			[UseCaseInputBoundary<InputData>]
		>();

		expectTypeOf(TestPresenter).constructorParameters.toEqualTypeOf<[(input: Model) => void]>();
		expectTypeOf(TestEntityGateway).constructorParameters.toEqualTypeOf<[TestDataSource]>();
	});
});
