# Contributing

Thanks for showing interest to contribute to `clean-architecture` 🥳.
We are open to contributions, we look forward to improving it with your help!

Here you will find guidelines that will help you to know how to contribute to this repository.
It can be about reporting an issue, proposing a bug fix, adding some features, and even more...

## 🥇 Your first contribution

1. Read the [Architecture section of the README](./README.md#️-architecture), in particular [Modules, slices, and layers](./README.md#modules-slices-and-layers).
2. Install the dependencies with `pnpm install`, then run `pnpm check` and `pnpm test` to get a green baseline.
3. Follow the recipe below, and run the checks listed in [AGENTS.md](./AGENTS.md) before opening a pull request.

## 🗂️ Conventions

The conventions (slice naming, file recipe, dependency rules, interaction patterns) are documented in the [README](./README.md#modules-slices-and-layers) and enforced by `clean-architecture/src/architecture.test.ts` and the [Oxlint configuration](./oxlint.config.ts). Commits follow the [Conventional Commits](https://www.conventionalcommits.org/) specification.

## 👨‍🍳 Recipes

### How to add a module?

A module is a bounded context under `clean-architecture/src/modules/<module>/`. Use
`modules/catalog` as the template and keep the same conventions (they are checked by
`src/architecture.test.ts`).

Name feature slices with a verb phrase (`<verb>-<noun>`) and entity slices with a singular noun.

1. **Entity slice** `<entity>/` (for example `product`, `bookmark`):
    - `entities/<entity>-entity.ts`: entity class extending `Entity<Attributes>` (no constructor: the
      base class owns it and freezes the `attributes`; getters expose them; static `create` returning a `Result`, guards and value objects from `shared/entities`), and the
      `<Entity>EntityGatewayBoundary` contract (`EntityGatewayBoundary`, with `toEntity`).
    - Inner layers of sibling slices import this file directly: it is the inner-facing API (there is no `entities/index.ts`).
    - `adapters/<entity>-entity-gateway.ts`: gateway class extending `EntityGateway<<Entity>DataSourceBoundary>` (no constructor) and
      implementing the entity gateway contract; `toEntity` maps the data source DTOs to entities.
    - `frameworks/data-sources/`: data source class implementing `<Entity>DataSourceBoundary` (or extending
      `NetworkDataSource<<Entity>DataSourceBoundaryDto, NetworkDto>` for network APIs, which implements it).
    - `frameworks/react/`: provider built with `createDependencyInjection` (one context per module).
    - `index.ts`: outer API (provider, hook).
2. **Feature slice** `<feature>/` (for example `get-products`, `toggle-bookmark`):
    - `use-cases/<feature>-use-case.ts`: `<Feature>InputData`, `<Feature>OutputData`,
      and the `<Feature>Interactor` class extending `UseCaseInteractor` (no constructor: the base class owns it, only `execute` is written).
    - `adapters/<feature>-controller.ts` (class extending `Controller`, no constructor),
      `adapters/<feature>-presenter.ts` (class extending `Presenter`, no constructor) and
      `adapters/<feature>-view-model.ts` (`ViewModel`).
    - `frameworks/react/`: a `use<Feature>` hook typed with `Hook` that wires gateway,
      interactor, presenter and controller, and the React view.
      The hook only wires; the view triggers `controller.execute`.
    - `index.ts`: public API of the slice.
    - A feature slice must not import another feature slice: use the entity slice, a host slot, or
      merge the slices (see the README section "Modules, slices, and layers").
3. Expose the module API in `<module>/index.ts` and compose it in `hosts/web` (modules never import
   each other; use slots or providers).
4. Test each layer: entity, gateway, data source, interactor (success and failure), presenter and
   controller.
5. Run the checks listed in [AGENTS.md](./AGENTS.md).
