import stackConfig from "@adbayb/stack/oxlint";

export default {
	...stackConfig,
	jsPlugins: [...stackConfig.jsPlugins, "eslint-plugin-boundaries"],
	overrides: [
		...stackConfig.overrides,
		{
			// Inner layers are technology-free: no package but the wrapped `Result`, and no I/O global.
			files: [
				"clean-architecture/src/modules/*/*/{entities,use-cases,adapters}/**/*",
				"clean-architecture/src/shared/{entities,use-cases,adapters}/**/*",
			],
			rules: {
				"no-restricted-globals": [
					"error",
					...[
						"document",
						"fetch",
						"globalThis",
						"localStorage",
						"navigator",
						"sessionStorage",
						"window",
						"WebSocket",
						"XMLHttpRequest",
					].map((name) => {
						return { name, message: "Only `frameworks` can perform I/O." };
					}),
				],
				"no-restricted-imports": [
					"error",
					{
						patterns: [
							{
								message: "Only `frameworks` can depend on a package.",
								regex: "^[^.]",
							},
						],
					},
				],
			},
		},
		{
			// Exemptions: tests import the runner, and the kernel wraps the `Result` package once.
			files: [
				"clean-architecture/src/**/{entities,use-cases,adapters}/**/*.test.ts",
				"clean-architecture/src/shared/entities/result.ts",
			],
			rules: { "no-restricted-imports": "off" },
		},
		{
			// React and the design system are UI details: data sources do not need them.
			files: [
				"clean-architecture/src/modules/*/*/frameworks/data-sources/**/*",
				"clean-architecture/src/shared/frameworks/data-sources/**/*",
			],
			rules: {
				"no-restricted-imports": [
					"error",
					{
						patterns: [
							{
								group: [
									"react",
									"react/*",
									"react-dom",
									"react-dom/*",
									"@adbayb/design-system",
									"@adbayb/design-system/*",
								],
								message: "Only `frameworks/react` can depend on a UI library.",
							},
						],
					},
				],
			},
		},
	],
	rules: {
		...stackConfig.rules,
		// Enforce architecture boundaries and Clean Architecture dependency rules for direct imports.
		"boundaries/dependencies": [
			"error",
			{
				checkInternals: true,
				default: "allow",
				policies: [
					{
						disallow: { to: { element: { type: "host" } } },
						from: {
							element: { type: ["module", "slice", "shared", "shared-framework"] },
						},
					},
					{
						disallow: { to: { element: { type: ["module", "slice"] } } },
						from: { element: { type: "shared-framework" } },
					},
					{
						disallow: {
							to: {
								element: {
									fileInternalPath: "!index.{ts,tsx}",
									type: "shared-framework",
								},
							},
						},
						from: { element: { type: ["host", "module", "slice"] } },
					},
					{
						disallow: { to: { element: { type: "shared-framework" } } },
						from: {
							file: { categories: ["entities", "use-cases", "adapters"] },
						},
					},
					{
						disallow: { to: { element: { type: "shared-framework" } } },
						from: { element: { type: "shared" } },
					},
					{
						disallow: {
							to: {
								element: {
									captured: { module: "!{{ from.element.captured.module }}" },
									type: "module",
								},
							},
						},
						from: { element: { type: ["module", "slice"] } },
					},
					{
						disallow: { to: { element: { type: ["module", "slice"] } } },
						from: { element: { type: "shared" } },
					},
					{
						disallow: { to: { element: { type: "slice" } } },
						from: { element: { type: "host" } },
					},
					{
						disallow: {
							to: { element: { fileInternalPath: "!index.ts", type: "module" } },
						},
						from: { element: { type: "host" } },
					},
					{
						disallow: {
							to: { element: { fileInternalPath: "!index.ts", type: "shared" } },
						},
						from: { element: { type: ["host", "module", "slice"] } },
					},
					{
						disallow: {
							to: {
								element: {
									captured: { module: "!{{ from.element.captured.module }}" },
									type: "slice",
								},
							},
						},
						from: { element: { type: ["module", "slice"] } },
					},
					{
						disallow: {
							to: {
								element: {
									captured: { module: "!{{ from.element.captured.module }}" },
									fileInternalPath: "!index.ts",
									type: "module",
								},
							},
						},
						from: { element: { type: ["module", "slice"] } },
					},
					{
						disallow: {
							to: {
								element: {
									captured: {
										module: "{{ from.element.captured.module }}",
										slice: "!{{ from.element.captured.slice }}",
									},
									fileInternalPath: "!index.ts",
									type: "slice",
								},
							},
						},
						from: { element: { type: "slice" } },
					},
					{
						allow: {
							to: {
								element: {
									captured: { module: "{{ from.element.captured.module }}" },
									fileInternalPath: "entities/*-entity.ts",
									type: "slice",
								},
							},
						},
						from: { element: { type: "slice" } },
					},
					{
						disallow: {
							to: { file: { categories: ["use-cases", "adapters", "frameworks"] } },
						},
						from: { file: { categories: "entities" } },
					},
					{
						disallow: {
							to: {
								element: {
									fileInternalPath: "index.ts",
									type: ["slice", "module"],
								},
							},
						},
						from: {
							element: { type: "slice" },
							file: { categories: ["entities", "use-cases", "adapters"] },
						},
					},
					{
						disallow: { to: { file: { categories: ["adapters", "frameworks"] } } },
						from: { file: { categories: "use-cases" } },
					},
					{
						disallow: { to: { file: { categories: "frameworks" } } },
						from: { file: { categories: "adapters" } },
					},
					{
						disallow: {
							to: {
								element: {
									captured: { technology: "design-system" },
									type: "shared-framework",
								},
							},
						},
						from: { file: { categories: "data-sources" } },
					},
					{
						disallow: {
							to: {
								element: {
									fileInternalPath: "index.ts",
									type: ["slice", "module"],
								},
							},
						},
						from: { file: { categories: "react" } },
					},
					{
						allow: {
							to: {
								element: {
									captured: { module: "{{ from.element.captured.module }}" },
									fileInternalPath: "frameworks/react/index.ts",
									type: "slice",
								},
							},
						},
						from: { file: { categories: "react" } },
					},
					{
						disallow: { to: { file: { categories: "data-sources" } } },
						from: { file: { categories: "react" } },
					},
				],
			},
		],
	},
	settings: {
		"boundaries/elements": [
			{
				capture: ["module", "slice"],
				partialMatch: false,
				pattern: "clean-architecture/src/modules/*/*",
				type: "slice",
			},
			{
				capture: ["module"],
				partialMatch: false,
				pattern: "clean-architecture/src/modules/*",
				type: "module",
			},
			{
				capture: ["technology"],
				partialMatch: false,
				pattern: "clean-architecture/src/shared/frameworks/*",
				type: "shared-framework",
			},
			{
				partialMatch: false,
				pattern: "clean-architecture/src/shared/*",
				type: "shared",
			},
			{
				partialMatch: false,
				pattern: "clean-architecture/src/hosts/*",
				type: "host",
			},
		],
		// The shared kernel follows the same layers as the slices, so the same dependency rules apply.
		"boundaries/files": [
			{
				category: "data-sources",
				pattern: "clean-architecture/src/{modules/*/*,shared}/frameworks/data-sources/**/*",
			},
			{
				category: "react",
				pattern: "clean-architecture/src/{modules/*/*,shared}/frameworks/react/**/*",
			},
			{
				category: "entities",
				pattern: "clean-architecture/src/{modules/*/*,shared}/entities/**/*",
			},
			{
				category: "use-cases",
				pattern: "clean-architecture/src/{modules/*/*,shared}/use-cases/**/*",
			},
			{
				category: "adapters",
				pattern: "clean-architecture/src/{modules/*/*,shared}/adapters/**/*",
			},
			{
				category: "frameworks",
				pattern: "clean-architecture/src/{modules/*/*,shared}/frameworks/**/*",
			},
		],
		"boundaries/include": ["clean-architecture/src/**/*"],
		"import/resolver": {
			typescript: { project: "clean-architecture/tsconfig.json" },
		},
	},
};
