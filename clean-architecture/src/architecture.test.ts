/// <reference types="node" />

import { spawnSync } from "node:child_process";
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";

const root = resolve(import.meta.dirname, "../..");
const sourceRoot = "clean-architecture/src";
const catalog = `${sourceRoot}/modules/catalog`;
const product = `${catalog}/product`;
const feature = `${catalog}/get-products`;
const orders = `${sourceRoot}/modules/orders`;
let fixtureRoot: string;

const createImport = (kind: "dynamic" | "type" | "value", specifier: string) => {
	const imports = {
		dynamic: `export const get = () => import("${specifier}");`,
		type: `export type { Contract } from "${specifier}";`,
		value: `export { value } from "${specifier}";`,
	};

	return imports[kind];
};

const createSpecifier = (fromPath: string, toPath: string) => {
	const path = relative(dirname(fromPath), toPath).replace(/\.ts$/u, "");

	return path.startsWith(".") ? path : `./${path}`;
};

describe("framework technology boundaries", () => {
	const probes: string[] = [];

	const lintProbe = (path: string, content: string) => {
		// The override globs are relative to the real configuration, so probes live in the source tree.
		const probe = join(root, path);

		probes.push(probe);
		mkdirSync(dirname(probe), { recursive: true });
		writeFileSync(probe, content);

		const result = spawnSync(
			join(root, "node_modules/.bin/oxlint"),
			["-c", join(root, "oxlint.config.ts"), "-f", "json", probe],
			{ cwd: root, encoding: "utf8" },
		);

		expect(result.error).toBeUndefined();
		expect(result.stdout).toMatch(/"number_of_files":\s*1/u);

		return result.stdout;
	};

	afterEach(() => {
		for (const probe of probes.splice(0)) {
			rmSync(probe, { force: true });
		}
	});

	test.each([
		["entity", `${product}/entities/react-probe.ts`, true],
		["use case", `${feature}/use-cases/react-probe.ts`, true],
		["adapter", `${product}/adapters/react-probe.ts`, true],
		["data source", `${product}/frameworks/data-sources/react-probe.ts`, true],
		["react framework", `${product}/frameworks/react/react-probe.ts`, false],
		["shared entity", `${sourceRoot}/shared/entities/react-probe.ts`, true],
		["shared use case", `${sourceRoot}/shared/use-cases/react-probe.ts`, true],
		["shared adapter", `${sourceRoot}/shared/adapters/react-probe.ts`, true],
	] as const)("should check React imports from %s", (_name, from, forbidden) => {
		const output = lintProbe(
			from,
			'import type { ReactNode } from "react";\n\nexport type Node = ReactNode;\n',
		);

		expect(output.includes("no-restricted-imports")).toBe(forbidden);
	});

	test.each([
		["use case", `${feature}/use-cases/package-probe.ts`, true],
		["data source", `${product}/frameworks/data-sources/package-probe.ts`, true],
		["react framework", `${product}/frameworks/react/package-probe.ts`, false],
	] as const)("should check UI package imports from %s", (_name, from, forbidden) => {
		const output = lintProbe(from, 'export { Button } from "@adbayb/design-system";\n');

		expect(output.includes("no-restricted-imports")).toBe(forbidden);
	});

	test("should reject the shared design system from a data source", () => {
		const output = lintProbe(
			`${product}/frameworks/data-sources/design-system-probe.ts`,
			'export { Button } from "../../../../../shared/frameworks/design-system";\n',
		);

		expect(output).toContain("no-restricted-imports");
	});

	test.each([
		["use case", `${feature}/use-cases/global-probe.ts`, true],
		["shared adapter", `${sourceRoot}/shared/adapters/global-probe.ts`, true],
		["data source", `${product}/frameworks/data-sources/global-probe.ts`, false],
	] as const)("should check I/O globals from %s", (_name, from, forbidden) => {
		const output = lintProbe(from, 'export const response = fetch("https://api.test");\n');

		expect(output.includes("no-restricted-globals")).toBe(forbidden);
	});
});

describe("architecture boundaries", () => {
	beforeAll(() => {
		const prefix = join(tmpdir(), "clean-architecture-boundaries-");

		fixtureRoot = realpathSync(mkdtempSync(prefix));

		for (const target of [
			`${product}/entities/entity.ts`,
			`${product}/entities/product-entity.ts`,
			`${product}/adapters/gateway.ts`,
			`${product}/frameworks/provider.ts`,
			`${product}/index.ts`,
			`${catalog}/index.ts`,
			`${catalog}/internal.ts`,
			`${orders}/index.ts`,
			`${orders}/order/entities/entity.ts`,
			`${sourceRoot}/shared/entities/index.ts`,
			`${sourceRoot}/shared/entities/private.ts`,
			`${sourceRoot}/shared/use-cases/private.ts`,
			`${sourceRoot}/shared/use-cases/index.ts`,
			`${sourceRoot}/shared/adapters/index.ts`,
			`${sourceRoot}/shared/frameworks/design-system/index.tsx`,
			`${sourceRoot}/shared/frameworks/data-sources/index.ts`,
			`${sourceRoot}/shared/frameworks/react/index.tsx`,
			`${sourceRoot}/hosts/web/main.ts`,
		]) {
			const path = join(fixtureRoot, target);

			mkdirSync(dirname(path), { recursive: true });
			writeFileSync(path, "export type Contract = string;\nexport const value = 1;\n");
		}
	});

	afterAll(() => {
		rmSync(fixtureRoot, { force: true, recursive: true });
	});

	test.each([
		[
			"entity to adapter type",
			`${product}/entities/probe.ts`,
			`${product}/adapters/gateway.ts`,
			"type",
			true,
		],
		[
			"use case to framework",
			`${feature}/use-cases/probe.ts`,
			`${product}/frameworks/provider.ts`,
			"value",
			true,
		],
		[
			"adapter to entity",
			`${product}/adapters/probe.ts`,
			`${product}/entities/entity.ts`,
			"value",
			false,
		],
		[
			"framework to adapter",
			`${product}/frameworks/probe.ts`,
			`${product}/adapters/gateway.ts`,
			"value",
			false,
		],
		[
			"slice entity file",
			`${feature}/use-cases/probe.ts`,
			`${product}/entities/product-entity.ts`,
			"type",
			false,
		],
		[
			"slice outer API from framework",
			`${feature}/frameworks/probe.ts`,
			`${product}/index.ts`,
			"value",
			false,
		],
		[
			"slice outer API from use case",
			`${feature}/use-cases/probe.ts`,
			`${product}/index.ts`,
			"value",
			true,
		],
		[
			"slice internals",
			`${feature}/use-cases/probe.ts`,
			`${product}/entities/entity.ts`,
			"type",
			true,
		],
		["own slice barrel", `${product}/entities/probe.ts`, `${product}/index.ts`, "type", true],
		[
			"own module barrel from entity",
			`${product}/entities/probe.ts`,
			`${catalog}/index.ts`,
			"value",
			true,
		],
		[
			"own module barrel from framework",
			`${feature}/frameworks/probe.ts`,
			`${catalog}/index.ts`,
			"value",
			true,
		],
		["cross-module API", `${product}/entities/probe.ts`, `${orders}/index.ts`, "type", true],
		[
			"cross-module internals",
			`${product}/entities/probe.ts`,
			`${orders}/order/entities/entity.ts`,
			"type",
			true,
		],
		[
			"module entry to other slice",
			`${catalog}/probe.ts`,
			`${orders}/order/entities/entity.ts`,
			"type",
			true,
		],
		[
			"cross-module root internals",
			`${orders}/order/entities/probe.ts`,
			`${catalog}/internal.ts`,
			"type",
			true,
		],
		[
			"module root internals",
			`${sourceRoot}/hosts/web/probe.ts`,
			`${catalog}/internal.ts`,
			"value",
			true,
		],
		[
			"host to module API",
			`${sourceRoot}/hosts/web/probe.ts`,
			`${catalog}/index.ts`,
			"value",
			false,
		],
		[
			"host to slice",
			`${sourceRoot}/hosts/web/probe.ts`,
			`${product}/index.ts`,
			"dynamic",
			true,
		],
		[
			"shared API",
			`${feature}/use-cases/probe.ts`,
			`${sourceRoot}/shared/use-cases/index.ts`,
			"type",
			false,
		],
		[
			"shared entity API from entity",
			`${product}/entities/probe.ts`,
			`${sourceRoot}/shared/entities/index.ts`,
			"type",
			false,
		],
		[
			"shared use case API from entity",
			`${product}/entities/probe.ts`,
			`${sourceRoot}/shared/use-cases/index.ts`,
			"type",
			true,
		],
		[
			"shared adapter API from entity",
			`${product}/entities/probe.ts`,
			`${sourceRoot}/shared/adapters/index.ts`,
			"type",
			true,
		],
		[
			"shared adapter API from use case",
			`${feature}/use-cases/probe.ts`,
			`${sourceRoot}/shared/adapters/index.ts`,
			"type",
			true,
		],
		[
			"shared adapter API from adapter",
			`${feature}/adapters/probe.ts`,
			`${sourceRoot}/shared/adapters/index.ts`,
			"type",
			false,
		],
		[
			"shared adapter API from framework",
			`${feature}/frameworks/probe.ts`,
			`${sourceRoot}/shared/adapters/index.ts`,
			"type",
			false,
		],
		[
			"shared use case API from shared entity layer",
			`${sourceRoot}/shared/entities/probe.ts`,
			`${sourceRoot}/shared/use-cases/index.ts`,
			"type",
			true,
		],
		[
			"shared entity API from shared adapter layer",
			`${sourceRoot}/shared/adapters/probe.ts`,
			`${sourceRoot}/shared/entities/index.ts`,
			"type",
			false,
		],
		[
			"shared internals",
			`${feature}/use-cases/probe.ts`,
			`${sourceRoot}/shared/use-cases/private.ts`,
			"type",
			true,
		],
		[
			"design system from entity",
			`${product}/entities/probe.ts`,
			`${sourceRoot}/shared/frameworks/design-system/index.tsx`,
			"value",
			true,
		],
		[
			"design system from adapter",
			`${product}/adapters/probe.ts`,
			`${sourceRoot}/shared/frameworks/design-system/index.tsx`,
			"value",
			true,
		],
		[
			"design system from framework",
			`${product}/frameworks/probe.ts`,
			`${sourceRoot}/shared/frameworks/design-system/index.tsx`,
			"value",
			false,
		],
		[
			"design system from host",
			`${sourceRoot}/hosts/web/probe.ts`,
			`${sourceRoot}/shared/frameworks/design-system/index.tsx`,
			"value",
			false,
		],
		[
			"shared data sources entry from use case",
			`${feature}/use-cases/probe.ts`,
			`${sourceRoot}/shared/frameworks/data-sources/index.ts`,
			"value",
			true,
		],
		[
			"shared data sources entry from framework",
			`${product}/frameworks/probe.ts`,
			`${sourceRoot}/shared/frameworks/data-sources/index.ts`,
			"value",
			false,
		],
		[
			"shared react entry from entity",
			`${product}/entities/probe.ts`,
			`${sourceRoot}/shared/frameworks/react/index.tsx`,
			"value",
			true,
		],
		[
			"shared react entry from framework",
			`${product}/frameworks/probe.ts`,
			`${sourceRoot}/shared/frameworks/react/index.tsx`,
			"value",
			false,
		],
		[
			"shared to module",
			`${sourceRoot}/shared/entities/probe.ts`,
			`${catalog}/index.ts`,
			"value",
			true,
		],
		[
			"module to host",
			`${product}/frameworks/probe.ts`,
			`${sourceRoot}/hosts/web/main.ts`,
			"value",
			true,
		],
	] as const)("should check %s", (_name, from, to, kind, forbidden) => {
		const fromPath = join(fixtureRoot, from);
		const toPath = join(fixtureRoot, to);

		mkdirSync(dirname(fromPath), { recursive: true });

		const specifier = createSpecifier(fromPath, toPath);

		writeFileSync(fromPath, `${createImport(kind, specifier)}\n`);

		const result = spawnSync(
			join(root, "node_modules/.bin/oxlint"),
			["-c", join(root, "oxlint.config.ts"), "-f", "json", fromPath],
			{
				cwd: root,
				encoding: "utf8",
				env: { ...process.env, ESLINT_PLUGIN_BOUNDARIES_ROOT_PATH: fixtureRoot },
			},
		);

		expect(result.error).toBeUndefined();
		expect(result.stderr).toBe("");
		expect(result.stdout).toMatch(/"number_of_files":\s*1/u);
		expect(result.stdout.includes('"code": "boundaries(dependencies)"')).toBe(forbidden);
	});
});

// Scanning helpers of the conventions and interaction pattern checks below.
const sourcePath = resolve(import.meta.dirname);

const listDirectories = (path: string) => {
	return readdirSync(path, { withFileTypes: true })
		.filter((entry) => {
			return entry.isDirectory();
		})
		.map((entry) => {
			return entry.name;
		});
};

const listEntries = (path: string) => {
	return existsSync(path) ? readdirSync(path) : [];
};

const sourceFilePattern = /\.tsx?$/u;
const importPattern = /(?:\bfrom\s+|\bimport\s*\(?\s*)["'](\.{1,2}\/[^"']*)["']/gu;
const indexSuffixPattern = /\/index$/u;

const listSourceFiles = (path: string) => {
	return readdirSync(path, { recursive: true, withFileTypes: true })
		.filter((entry) => {
			return entry.isFile() && sourceFilePattern.test(entry.name);
		})
		.map((entry) => {
			return join(entry.parentPath, entry.name);
		});
};

// Relative specifiers of static imports, re-exports, side-effect imports, and dynamic imports.
const listRelativeImports = (file: string) => {
	const content = readFileSync(file, "utf8");

	return Array.from(content.matchAll(importPattern), (match) => {
		return match[1] ?? "";
	});
};

// Path of a file relative to the source root, without extension nor trailing `/index`.
const toSourcePath = (path: string) => {
	return relative(sourcePath, path)
		.split(sep)
		.join("/")
		.replace(sourceFilePattern, "")
		.replace(indexSuffixPattern, "");
};

type ImportEdge = {
	readonly from: string;
	readonly to: string;
};

const listImportEdges = () => {
	return listSourceFiles(sourcePath).flatMap((file) => {
		return listRelativeImports(file).map((specifier) => {
			return {
				from: toSourcePath(file),
				to: toSourcePath(resolve(dirname(file), specifier)),
			};
		});
	});
};

const modulesRoot = resolve(sourcePath, "modules");
const hostConstructionPattern = /\bnew \w+(?:EntityGateway|DataSource)\b/u;

/*
 * Required file (relative to the slice), the text it must contain (the shared primitive it is built
 * with), and the text it must not contain. The building blocks extending a shared base class declare
 * no constructor: the base class owns it, so the injected dependencies are the ones its type
 * arguments fix. The recipe is documented in the CONTRIBUTING guide: keep both in sync.
 */
type Convention = readonly [file: string, required: string, forbidden?: string];

const featureConventions = (name: string): readonly Convention[] => {
	return [
		[`use-cases/${name}-use-case.ts`, "extends UseCaseInteractor<", "constructor("],
		[`adapters/${name}-controller.ts`, "extends Controller<", "constructor("],
		[`adapters/${name}-presenter.ts`, "extends Presenter<", "constructor("],
		[`adapters/${name}-view-model.ts`, "ViewModel"],
		[`frameworks/react/use-${name}.ts`, "Hook"],
	];
};

const toPascalCase = (name: string) => {
	return name
		.split("-")
		.map((word) => {
			return word.charAt(0).toUpperCase() + word.slice(1);
		})
		.join("");
};

const entityConventions = (name: string): readonly Convention[] => {
	return [
		[`entities/${name}-entity.ts`, "extends Entity<", "constructor("],
		[`entities/${name}-entity.ts`, "public static create("],
		[`entities/${name}-entity.ts`, "EntityGatewayBoundary"],
		[`adapters/${name}-entity-gateway.ts`, "extends EntityGateway<", "constructor("],
		[
			`adapters/${name}-entity-gateway.ts`,
			`implements ${toPascalCase(name)}EntityGatewayBoundary`,
		],
		[`adapters/${name}-entity-gateway.ts`, "DataSourceBoundary"],
	];
};

const isViolated = (slicePath: string, [file, required, forbidden]: Convention) => {
	const path = join(slicePath, file);

	if (!existsSync(path)) {
		return true;
	}

	const content = readFileSync(path, "utf8");

	return !content.includes(required) || (forbidden !== undefined && content.includes(forbidden));
};

// Data sources implement the data source contract of their own entity slice.
const createDataSourcePattern = (name: string) => {
	return new RegExp(`implements ${toPascalCase(name)}DataSourceBoundary\\b`, "u");
};

const findInvalidDataSources = (slicePath: string) => {
	const path = join(slicePath, "frameworks", "data-sources");

	if (!existsSync(path)) {
		return ["frameworks/data-sources"];
	}

	const dataSourcePattern = createDataSourcePattern(basename(slicePath));

	return listSourceFiles(path)
		.filter((file) => {
			return (
				!file.endsWith(".test.ts") && !dataSourcePattern.test(readFileSync(file, "utf8"))
			);
		})
		.map((file) => {
			return relative(slicePath, file);
		});
};

// Sibling slices export these classes for the host, so checking the import path is not enough.
const findHostConstructions = (slicePath: string) => {
	const path = join(slicePath, "frameworks", "react");

	return (existsSync(path) ? listSourceFiles(path) : []).filter((file) => {
		return hostConstructionPattern.test(readFileSync(file, "utf8"));
	});
};

// Behavior lives in classes: a source file of these layers without a class is a standalone function.
const classBasedLayers = ["adapters", "use-cases"];

const findStandaloneBehaviors = (slicePath: string) => {
	return classBasedLayers
		.flatMap((layer) => {
			const path = join(slicePath, layer);

			return existsSync(path) ? listSourceFiles(path) : [];
		})
		.filter((file) => {
			return (
				!file.endsWith(".test.ts") &&
				!file.endsWith("-view-model.ts") &&
				!/^(?:export )?(?:abstract )?class /mu.test(readFileSync(file, "utf8"))
			);
		})
		.map((file) => {
			return relative(slicePath, file);
		});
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
		slices
			.filter((slice) => {
				return !slice.isFeature;
			})
			.map((slice) => {
				return [slice.label, slice] as const;
			}),
	)("should implement the data source contract in %s", (_label, slice) => {
		expect(findInvalidDataSources(slice.path)).toStrictEqual([]);
	});

	test.each(
		slices.map((slice) => {
			return [slice.label, slice] as const;
		}),
	)("should keep behaviors in classes in %s", (_label, slice) => {
		expect(findStandaloneBehaviors(slice.path)).toStrictEqual([]);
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
		slices.map((slice) => {
			return [slice.label, slice] as const;
		}),
	)("should only contain layers and an entry point in %s", (_label, slice) => {
		const unexpected = listEntries(slice.path).filter((entry) => {
			return !["index.ts", ...Object.keys(layerRanks)].includes(entry);
		});

		expect(unexpected).toStrictEqual([]);
	});

	test.each(
		slices.map((slice) => {
			return [slice.label, slice] as const;
		}),
	)(
		"should leave the construction of gateways and data sources to the host in %s",
		(_label, slice) => {
			expect(findHostConstructions(slice.path)).toStrictEqual([]);
		},
	);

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

const featureSlices = new Set(
	listDirectories(modulesRoot).flatMap((moduleName) => {
		return listDirectories(join(modulesRoot, moduleName))
			.filter((name) => {
				return existsSync(join(modulesRoot, moduleName, name, "use-cases"));
			})
			.map((name) => {
				return `${moduleName}/${name}`;
			});
	}),
);

const parse = (path: string) => {
	const [area = "", moduleName = "", sliceName = "", layer = ""] = path.split("/");
	const isModule = area === "modules";
	const hasSlice = isModule && sliceName !== "";

	return {
		area,
		layer,
		moduleName: isModule ? moduleName : "",
		slice: hasSlice ? `${moduleName}/${sliceName}` : "",
	};
};

type Rule = {
	readonly name: string;
	readonly isViolation: (edge: ImportEdge) => boolean;
	// A violating and a valid edge, proving that the rule detects what it claims.
	readonly samples: { readonly invalid: ImportEdge; readonly valid: ImportEdge };
};

const sharedEntryPattern = /^shared\/(?:entities|use-cases|adapters|frameworks\/[^/]+)$/u;

// Layers ordered from the innermost to the outermost.
const layerRanks: Record<string, number> = {
	"adapters": 2,
	"entities": 0,
	"frameworks": 3,
	"use-cases": 1,
};

const layerRank = (path: string) => {
	const [area = "", second = "", , third = ""] = path.split("/");
	const layer = area === "shared" ? second : third;

	return layerRanks[layer] ?? -1;
};

const rules: readonly Rule[] = [
	{
		name: "a module never imports another module",
		isViolation({ from, to }) {
			const source = parse(from);
			const target = parse(to);

			return (
				target.moduleName !== "" &&
				source.moduleName !== target.moduleName &&
				source.area === "modules"
			);
		},
		samples: {
			invalid: { from: "modules/catalog/product/entities/a", to: "modules/bookmark" },
			valid: {
				from: "modules/catalog/product/entities/a",
				to: "modules/catalog/get-products",
			},
		},
	},
	{
		name: "a module never imports a host",
		isViolation({ from, to }) {
			return from.startsWith("modules/") && to.startsWith("hosts");
		},
		samples: {
			invalid: { from: "modules/catalog/index", to: "hosts/web/main" },
			valid: { from: "modules/catalog/index", to: "shared" },
		},
	},
	{
		name: "a host only imports module public APIs",
		isViolation({ from, to }) {
			return (
				from.startsWith("hosts/") && to.startsWith("modules/") && to.split("/").length > 2
			);
		},
		samples: {
			invalid: { from: "hosts/web/main", to: "modules/catalog/get-products" },
			valid: { from: "hosts/web/main", to: "modules/catalog" },
		},
	},
	{
		name: "a slice never imports a module entry point",
		isViolation({ from, to }) {
			return (
				parse(from).slice !== "" && parse(to).area === "modules" && parse(to).slice === ""
			);
		},
		samples: {
			invalid: { from: "modules/catalog/product/entities/a", to: "modules/catalog" },
			valid: { from: "modules/catalog/index", to: "modules/catalog/product" },
		},
	},
	{
		name: "React code never chooses a data source: the host does",
		isViolation({ from, to }) {
			return (
				/^modules\/.+\/frameworks\/react\//u.test(from) &&
				to.includes("/frameworks/data-sources/")
			);
		},
		samples: {
			invalid: {
				from: "modules/catalog/product/frameworks/react/a",
				to: "modules/catalog/product/frameworks/data-sources/b",
			},
			valid: {
				from: "modules/catalog/product/frameworks/react/a",
				to: "modules/catalog/product/entities/product-entity",
			},
		},
	},
	{
		name: "the shared kernel never imports modules or hosts",
		isViolation({ from, to }) {
			return (
				from.startsWith("shared/") && (to.startsWith("modules") || to.startsWith("hosts"))
			);
		},
		samples: {
			invalid: { from: "shared/entities/a", to: "modules/catalog" },
			valid: { from: "shared/entities/a", to: "shared/entities/b" },
		},
	},
	{
		name: "modules and hosts only import the shared entry points",
		isViolation({ from, to }) {
			const isConsumer = from.startsWith("modules/") || from.startsWith("hosts/");

			return isConsumer && to.startsWith("shared/") && !sharedEntryPattern.test(to);
		},
		samples: {
			invalid: { from: "modules/catalog/index", to: "shared/entities/guard" },
			valid: { from: "modules/catalog/index", to: "shared/frameworks/react" },
		},
	},
	{
		name: "layers only import the same or an inner layer of the shared kernel",
		isViolation({ from, to }) {
			const isKernel = to.startsWith("shared/") && layerRank(to) !== -1;

			return isKernel && layerRank(from) !== -1 && layerRank(from) < layerRank(to);
		},
		samples: {
			invalid: {
				from: "modules/catalog/get-products/use-cases/a",
				to: "shared/adapters",
			},
			valid: {
				from: "modules/catalog/get-products/adapters/a",
				to: "shared/use-cases",
			},
		},
	},
	{
		name: "an entity slice never imports a feature slice",
		isViolation({ from, to }) {
			const source = parse(from);
			const target = parse(to);
			const isEntitySlice = source.slice !== "" && !featureSlices.has(source.slice);

			return (
				isEntitySlice &&
				target.slice !== source.slice &&
				featureSlices.has(target.slice) &&
				source.moduleName === target.moduleName
			);
		},
		samples: {
			invalid: {
				from: "modules/catalog/product/entities/a",
				to: "modules/catalog/get-products",
			},
			valid: {
				from: "modules/catalog/get-products/use-cases/a",
				to: "modules/catalog/product/entities/product-entity",
			},
		},
	},
	{
		name: "inner layers reach a sibling slice only through its entity files",
		isViolation({ from, to }) {
			const source = parse(from);
			const target = parse(to);
			const isInnerLayer = ["adapters", "entities", "use-cases"].includes(source.layer);
			const isSibling = target.slice !== "" && target.slice !== source.slice;

			return (
				isInnerLayer &&
				isSibling &&
				!new RegExp(`^modules/${target.slice}/entities/[^/]+-entity$`, "u").test(to)
			);
		},
		samples: {
			invalid: {
				from: "modules/catalog/get-products/use-cases/a",
				to: "modules/catalog/product",
			},
			valid: {
				from: "modules/catalog/get-products/use-cases/a",
				to: "modules/catalog/product/entities/product-entity",
			},
		},
	},
];

const edges = listImportEdges();

describe("interaction patterns", () => {
	test("should scan the import graph", () => {
		expect(edges.length).toBeGreaterThan(0);
	});

	test.each(
		rules.map((rule) => {
			return [rule.name, rule] as const;
		}),
	)("should enforce that %s", (_name, rule) => {
		const violations = edges.filter((edge) => {
			return rule.isViolation(edge);
		});

		expect(violations).toStrictEqual([]);
	});

	test.each(
		rules.map((rule) => {
			return [rule.name, rule] as const;
		}),
	)("should detect a violation of the rule that %s", (_name, rule) => {
		expect(rule.isViolation(rule.samples.invalid)).toBe(true);
		expect(rule.isViolation(rule.samples.valid)).toBe(false);
	});
});
