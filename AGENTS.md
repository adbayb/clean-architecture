# Agent instructions

This repository is a reference implementation of Clean Architecture. Consistency between modules
is the product: a new module must look like the existing ones, not like a simplified variant.

## Before adding or changing a module

1. Read the reference module end to end: `clean-architecture/src/modules/catalog/` (feature slice
   `get-products`, entity slice `product`) and the shared primitives in
   `clean-architecture/src/shared/` (organized by layer: `entities`, `use-cases`, `adapters`,
   `frameworks`).
2. Follow the recipe in [CONTRIBUTING.md](./CONTRIBUTING.md#how-to-add-a-module). Copy the shape of
   the reference files; do not invent inline types where a shared primitive exists.
3. Reuse a shared primitive before writing a local type. Local `{ execute }` or `{ display }`
   structural types, object-literal controllers or presenters, and bare `type` entities are
   violations: building blocks are classes extending the shared base classes, which own their
   constructor (the dependencies each block receives), or implementing the shared contracts.

## Non-negotiable conventions

- Slice names: a feature slice is a verb phrase (`<verb>-<noun>`: `get-products`,
  `toggle-bookmark`), an entity slice is a singular noun (`product`, `bookmark`). Files are named
  after their slice.
- Feature slice `<name>` has `use-cases/<name>-use-case.ts` (`extends UseCaseInteractor`),
  `adapters/<name>-controller.ts` (`extends Controller`), `adapters/<name>-presenter.ts`
  (`extends Presenter`), `adapters/<name>-view-model.ts` (`ViewModel`), and a `use<Name>` hook in
  `frameworks/react/` typed with `Hook`.
- Entity slice `<entity>` has `entities/<entity>-entity.ts` (a class `extends Entity<Attributes>` with no
  constructor, getters over the protected `attributes`, and a static `create`, guards, value objects, `EntityGatewayBoundary`),
  `adapters/<entity>-entity-gateway.ts` (a class `extends EntityGateway` and `implements` the gateway boundary over a
  `DataSourceBoundary` limited to the operations it calls, mapping DTOs to entities with a protected `toEntity`), a data source in
  `frameworks/data-sources/` (a class `implements <Entity>DataSourceBoundary`,
  and `extends NetworkDataSource<Dto>` for a network API, validating the response in `toDto`), and a provider in `frameworks/react/` built with
  `createDependencyInjection`.
- `Entity`, `UseCaseInteractor`, `Controller`, `Presenter` and `EntityGateway` own the constructor: subclasses
  declare no constructor and only implement their methods, so each block receives exactly the
  dependencies its type arguments fix (entity attributes, named dependencies and presenter, use case, view model change handler,
  data source); `architecture.test.ts` rejects a `constructor(` in their files.
- Use cases take input data and give output data (`UseCaseInputData`, `UseCaseOutputData`), never
  entities. Presenters turn output data into view models. Failures travel as `Result` / `failure`
  data, not thrown errors: a failure is a `DomainError` with a `code`, and presenters translate it with
  `formatFailure` instead of displaying its message.
- Controllers and use cases are async. A controller `await`s the use case and returns nothing (its
  contract is `Promise<void>`), and the same applies to any `void` contract that delegates to async
  work. Views call hooks, not use cases: a hook
  only wires gateway, interactor, presenter and controller and returns `{ controller, viewModel }`,
  and the view triggers `controller.execute` in an effect and `controller.dispose` on its cleanup.
  A use case keeping a view in sync with changes (a subscription through the entity gateway)
  releases it in `dispose`, and never presents a response that is outdated or received after `dispose`: change notification is use case behavior, not a React helper.
- Feature slices never import each other (checked by `architecture.test.ts`). Share data and state
  through the entity slice (contract and provider), compose UI through host slots, or merge the
  slices if they are one capability. See the README section "Modules, slices, and
  layers".
- Only the host chooses concrete data sources: `hosts/web/index.tsx` constructs the gateways and the
  providers receive them.
- Modules never import each other; the host composes them (slots, providers). The design system
  and the other framework helpers live in `shared/frameworks/{design-system,react,data-sources}`;
  each is imported through its own entry point by frameworks and hosts only, and the kernel layers
  (`shared/entities`, `shared/use-cases`, `shared/adapters`) stay free of them. Import each kernel
  layer through its own entry point and respect the layer direction (a use case cannot import
  `shared/adapters`); there is no root `shared` entry point.
- `frameworks/` only contains `react/` (anything importing React: views, hooks, providers) and
  `data-sources/` (I/O implementations). Nothing else may import React. The inner layers import no package and use
  no I/O global (`fetch`, `window`, ...); the kernel only wraps `@open-vanilla/result`.
- Import slices only through their `index.ts`.

## Checks

Run before finishing, all must pass:

```bash
pnpm exec oxlint -c oxlint.config.ts clean-architecture/src
pnpm exec oxfmt --check clean-architecture/src
cd clean-architecture && pnpm exec tsc --noEmit && pnpm exec vitest run
```

`src/architecture.test.ts` guards the dependency boundaries (lint fixtures), the file and
primitive conventions above, and the module and slice interaction rules on the real import graph.
If a convention must change, change the recipe, the test and this file together.
