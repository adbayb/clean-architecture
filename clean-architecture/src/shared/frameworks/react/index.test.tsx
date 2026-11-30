import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { createDependencyInjection } from ".";
import type { EntityGatewayBoundary } from "../../entities";

const gateway = {
	toEntity: () => {
		return undefined;
	},
} as unknown as EntityGatewayBoundary;

describe(createDependencyInjection, () => {
	test("should provide the entity gateway to consumers", () => {
		const { DependencyInjection, useDependencyInjection } = createDependencyInjection();

		const Consumer = () => {
			return <span>{String(useDependencyInjection().entityGateway === gateway)}</span>;
		};

		expect(
			renderToStaticMarkup(
				<DependencyInjection entityGateway={gateway}>
					<Consumer />
				</DependencyInjection>,
			),
		).toBe("<span>true</span>");
	});

	test("should throw when consumed outside of its provider", () => {
		const { useDependencyInjection } = createDependencyInjection();

		const Consumer = () => {
			useDependencyInjection();

			return <i />;
		};

		expect(() => {
			return renderToStaticMarkup(<Consumer />);
		}).toThrow(TypeError);
	});

	test("should not share contexts between calls", () => {
		const first = createDependencyInjection();
		const second = createDependencyInjection();

		const Consumer = () => {
			second.useDependencyInjection();

			return <i />;
		};

		expect(() => {
			renderToStaticMarkup(
				<first.DependencyInjection entityGateway={gateway}>
					<Consumer />
				</first.DependencyInjection>,
			);
		}).toThrow(TypeError);
	});
});
