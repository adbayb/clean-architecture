/// <reference types="node" />

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { describe, expect, test } from "vitest";

const modulesRoot = resolve(import.meta.dirname, "modules");

const listEntries = (path: string) => {
	return existsSync(path) ? readdirSync(path) : [];
};

const listDirectories = (path: string) => {
	return readdirSync(path, { withFileTypes: true })
		.filter((entry) => {
			return entry.isDirectory();
		})
		.map((entry) => {
			return entry.name;
		});
};

/*
 * Required file (relative to the slice) and the shared primitive it must be built with. The recipe
 * is documented in the CONTRIBUTING guide: keep both in sync.
 */
const featureConventions = (name: string) => {
	return [
		[`use-cases/${name}-use-case.ts`, "UseCaseInteractorFactory"],
		[`adapters/${name}-controller.ts`, "ControllerFactory"],
		[`adapters/${name}-presenter.ts`, "PresenterFactory"],
		[`adapters/${name}-view-model.ts`, "ViewModel"],
		[`frameworks/react/use-${name}.ts`, "Hook"],
	] as const;
};

const entityConventions = (name: string) => {
	return [
		[`entities/${name}-entity.ts`, "createEntityFactory"],
		[`entities/${name}-entity.ts`, "EntityGatewayBoundary"],
		[`adapters/${name}-entity-gateway.ts`, "EntityGatewayFactory"],
		[`adapters/${name}-entity-gateway.ts`, "DataSourceBoundary"],
		["entities/index.ts", "export"],
	] as const;
};

const isViolated = (slicePath: string, [file, primitive]: readonly [string, string]) => {
	const path = join(slicePath, file);

	return !existsSync(path) || !readFileSync(path, "utf8").includes(primitive);
};

const listSourceFiles = (path: string) => {
	return readdirSync(path, { recursive: true, withFileTypes: true })
		.filter((entry) => {
			return entry.isFile() && /\.tsx?$/u.test(entry.name);
		})
		.map((entry) => {
			return join(entry.parentPath, entry.name);
		});
};

const listRelativeImports = (file: string) => {
	const content = readFileSync(file, "utf8");

	return Array.from(
		content.matchAll(/(?:from\s+|import\(\s*)["'](\.{1,2}\/[^"']*)["']/gu),
		(match) => {
			return match[1] ?? "";
		},
	);
};

const slices = listDirectories(modulesRoot).flatMap((moduleName) => {
	return listDirectories(join(modulesRoot, moduleName)).map((name) => {
		const path = join(modulesRoot, moduleName, name);
		const isFeature = existsSync(join(path, "use-cases"));

		return {
			label: `${moduleName}/${name}`,
			conventions: isFeature ? featureConventions(name) : entityConventions(name),
			frameworkEntries: listEntries(join(path, "frameworks")),
			isFeature,
			path,
		};
	});
});

const featureLabels = new Set(
	slices
		.filter((slice) => {
			return slice.isFeature;
		})
		.map((slice) => {
			return slice.label;
		}),
);

const findImportedFeatures = (slice: { label: string; path: string }) => {
	const importedFeatures = listSourceFiles(slice.path).flatMap((file) => {
		return listRelativeImports(file).map((specifier) => {
			return relative(modulesRoot, resolve(dirname(file), specifier))
				.split(sep)
				.slice(0, 2);
		});
	});

	const otherFeatures = importedFeatures
		.map(([moduleName, name]) => {
			return `${moduleName}/${name}`;
		})
		.filter((label) => {
			return label !== slice.label && featureLabels.has(label);
		});

	return otherFeatures;
};

describe("module conventions", () => {
	test("should find slices to check", () => {
		expect(slices.length).toBeGreaterThan(0);
	});

	test.each(
		slices.map((slice) => {
			return [slice.label, slice] as const;
		}),
	)("should follow the slice recipe in %s", (_label, slice) => {
		expect(existsSync(join(slice.path, "index.ts"))).toBe(true);

		const violations = slice.conventions.filter((convention) => {
			return isViolated(slice.path, convention);
		});

		expect(violations).toStrictEqual([]);
	});

	test.each(
		slices.map((slice) => {
			return [slice.label, slice] as const;
		}),
	)("should group frameworks by technology role in %s", (_label, slice) => {
		const unexpected = slice.frameworkEntries.filter((entry) => {
			return !["data-sources", "react"].includes(entry);
		});

		expect(unexpected).toStrictEqual([]);
	});

	test.each(
		slices
			.filter((slice) => {
				return slice.isFeature;
			})
			.map((slice) => {
				return [slice.label, slice] as const;
			}),
	)("should not import another feature slice from %s", (_label, slice) => {
		expect(findImportedFeatures(slice)).toStrictEqual([]);
	});
});
