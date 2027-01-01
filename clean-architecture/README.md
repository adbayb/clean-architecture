<div align="center">
    <h1>🏗️ Clean Architecture</h1>
    <strong>A clean architecture example to implement testable and evolutive enterprise applications</strong>
</div>
<br>
<br>

## ✨ Overview

A TypeScript implementation of [the Clean Architecture specified by Robert C. Martin (Uncle Bob)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), applied to a web application that displays a catalog of products retrieved from [DummyJSON](https://dummyjson.com/):

- Browse the products and search them by title or brand, ignoring case and surrounding whitespace.
- Sort the products by price, low to high or high to low. The default order is the one returned by DummyJSON.
- Toggle a bookmark on a product, and open the bookmarks drawer to view the list, where each bookmark can be toggled off.
- See loading, empty, and error states. The products already displayed stay visible while the next request is pending, and an older response never overwrites a newer one.

The workspace uses the [Stack single-project template](https://github.com/adbayb/stack/tree/main/stack/templates/single-project), React, the [design system](https://github.com/adbayb/design-system), Vite, Vitest, pnpm, and Turborepo.
It contains the web application package; the workspace is defined by [pnpm-workspace.yaml](https://github.com/adbayb/clean-architecture/blob/main/pnpm-workspace.yaml).

The codebase combines three complementary approaches:

- [Clean Architecture layers](#layers) isolate the business rules from details such as frameworks and external services.
- A [modular monolith](#modules) groups the code per bounded context.
- [Vertical slices](#slices) group the code per business feature within a module.

[Lint rules and architecture tests](#testing-strategy) check the boundaries between modules, slices, and layers.

<br>

## 🚀 Usage

Use the Node.js and pnpm versions declared by `devEngines` in the root [`package.json`](https://github.com/adbayb/clean-architecture/blob/main/package.json), and run the commands from the repository root.

1. Install the locked dependencies:

    ```bash
    pnpm install --frozen-lockfile
    ```

2. Start the development server and open the URL printed by Vite:

    ```bash
    pnpm watch
    ```

    The catalog requires access to `https://dummyjson.com/products/`. If the service is unavailable, the page displays an error. To build and preview the production website:

    ```bash
    pnpm build
    pnpm start
    ```

3. Run the complete suite:

    ```bash
    pnpm test
    pnpm check
    ```

<br>

## 🏗️ Architecture

The Clean Architecture is an architectural pattern that enables the creation of loosely coupled and testable systems by enforcing a clear separation of concerns. This separation isolates the business rules from the details (such as frameworks and external dependencies like databases), making the system more maintainable and evolutive.

### When Clean Architecture fits

Clean Architecture pays off in a module whose business rules are worth protecting, and which also shows at least two of these signals today:

- Several use cases share entities with invariants and must stay in sync.
- The output needs its own layer: several formats, or presentation logic worth testing without the UI.
- Many contributors need one identical, tool-checked recipe for every capability.

The trade-off is the number of files and indirections. Here, a query with a UI needs six files (use case, controller, presenter, view model, hook, and view), before its entry point and tests. For code that mostly validates, maps, and stores data, that structure protects nothing. This catalog is small on purpose, so the structure stays easy to read; an application this simple would not need it.

This structure can suit enterprise applications with long-lived business rules, multiple use cases, and teams that benefit from consistent boundaries. It does not by itself make a system enterprise-grade: operational and security requirements still need their own solutions.

#### Comparison with other architecture styles

[Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html), published by Robert C. Martin in 2012, followed [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/) by Alistair Cockburn in 2005 and [Onion Architecture](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/) by Jeffrey Palermo in 2008. All three protect application behavior from technology details and can support domain-driven design without requiring it.

- Hexagonal Architecture separates the application inside from external devices through ports and adapters, leaving the hexagon's internal structure open.
- Onion Architecture organizes responsibilities in layers with dependencies pointing toward the domain.
- Clean Architecture describes entities, use cases, adapters, and frameworks with an inward dependency rule. It is more prescriptive about these roles than Hexagonal Architecture, although the number of circles can vary.

The neighboring examples implement a similar catalog with the same modules:

- [Vertical Slice Architecture](https://github.com/adbayb/vertical-slice-architecture): this example uses plain files without layers for operations that read as one procedure. A more complex slice can use layers.
- [Hexagonal Architecture](https://github.com/adbayb/hexagonal-architecture): this example uses one hexagon per module to isolate rules from the UI and live services.

### Overview

Modules group business areas, slices group capabilities or entities, and layers separate their responsibilities.

```text
                                      host: composes the modules through their public APIs
                                                                ▼
                    ┌─────────────────────────────────────────────────────┐ ┌──────────────────────────────────────────────────────────────────────────────┐
                    │ module: catalog                                     │ │ module: bookmark                                                             │
                    │ ┌────────────────────────┬────────────────────────┐ │ │ ┌────────────────────────┬────────────────────────┬────────────────────────┐ │
                    │ │  slice: get-products   │     slice: product     │ │ │ │ slice: toggle-bookmark │ slice: view-bookmarks  │    slice: bookmark     │ │
                    │ ├────────────────────────┼────────────────────────┤ │ │ ├────────────────────────┼────────────────────────┼────────────────────────┤ │
layer: frameworks ▲ │ │        ■               │        ■               │ │ │ │        ■               │        ■               │        ■               │ │   ▲
layer: adapters   │ │ │        ■               │        ■               │ │ │ │        ■               │        ■               │        ■               │ │   │ layers: source
layer: use-cases  │ │ │        ■               │                        │ │ │ │        ■               │        ■               │                        │ │   │ dependencies point
layer: entities   │ │ │                        │        ■               │ │ │ │                        │                        │        ■               │ │   │ inward, per slice
                    │ └────────────────────────┴────────────────────────┘ │ │ └────────────────────────┴────────────────────────┴────────────────────────┘ │
                    └─────────────────────────────────────────────────────┘ └──────────────────────────────────────────────────────────────────────────────┘
                                                                ▲
                                   shared kernel: entities, use-cases, adapters layers, and shared/frameworks
```

Read it from the outside in: the host composes **modules** (outer boxes), each module contains independent **slices** (columns, `■` marks the layers a slice has), and each slice is built from **layers** (rows) whose source dependencies point inward.
An entity slice such as `bookmark` has no use cases, and a feature slice has no entities of its own.

#### Levels of organization

Each level groups code differently, answers a different question, and has its own dependency rule:

| Level      | Groups                                               | Answers the question                  | Public entry point                                           | Dependency rule                                                                            | Example                                        |
| ---------- | ---------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| **Module** | Slices of one business capability area               | "Which part of the business is this?" | `modules/<module>/index.ts`                                  | Modules never import each other; the host composes them                                    | `catalog`, `bookmark`                          |
| **Slice**  | Everything needed by one capability or one entity    | "What does the application do?"       | `index.ts` (outer) and `entities/<entity>-entity.ts` (inner) | Feature slices never import each other; they share only through an entity slice's contract | `toggle-bookmark`, `get-products`, `product`   |
| **Layer**  | Code with the same abstraction level, inside a slice | "How is this capability built?"       | Layer directories (no public entry point)                    | The Clean Architecture dependency rule: source dependencies only point inward              | `use-cases/`, `adapters/`, `frameworks/react/` |

The rules are independent and do not substitute for each other: a slice importing another slice can still respect the layer direction, and a slice can be perfectly independent while breaking layer direction.

#### Folder structure

The folders mirror the levels above: the application is a single package containing a web host, business modules, and a shared kernel:

```text
clean-architecture/src/
  hosts/web/                       # React entry point and composition
  modules/
    catalog/                       # Catalog module
      index.ts                     # Module API
      get-products/                # Feature slice
      product/                     # Entity slice
    bookmark/                      # Bookmark module
      index.ts                     # Module API
      toggle-bookmark/             # Feature slice: bookmark button (check, add or remove)
      view-bookmarks/              # Feature slice: display bookmarked products
      bookmark/                    # Entity slice
  shared/                          # Shared kernel, organized by the same layers as slices
    entities/                      # Entity, value objects, guards, result
    use-cases/                     # Use case input, output, and interactor contracts
    adapters/                      # Controller, presenter, view model, gateway contracts
    frameworks/                    # Technology helpers, one entry point each
      design-system/               # Entry point to @adbayb/design-system
      data-sources/                # Network data source base class
      react/                       # Dependency injection and hook contract
```

#### How the levels interact at runtime

To illustrate how the levels interact at runtime, the diagram below follows one module, catalog, through one request: loading products. It shows runtime calls, not the direction of source-code dependencies, which point inward (see [Layers](#layers)). Each participant is annotated with its layer, and hooks, which only wire the view, controller, use case, and presenter, are not shown.

The get products use case receives the search query and the sort direction as input data, so each change runs it again: it reads the products through the entity gateway, filters and sorts them, and the presenter formats the result.
When the catalog view loads:

```mermaid
sequenceDiagram
    participant View as Catalog view<br/>(frameworks/react)
    participant Controller as Controller<br/>(adapters)
    participant UseCase as Get products use case<br/>(use-cases)
    participant Gateway as Product gateway<br/>(adapters)
    participant DataSource as DummyJSON data source<br/>(frameworks/data-sources)
    participant API as DummyJSON API
    participant Presenter as Presenter<br/>(adapters)

    View->>Controller: execute
    Controller->>UseCase: execute
    UseCase->>Gateway: getMany
    Gateway->>DataSource: readMany
    DataSource->>API: GET /products/?limit=0
    API-->>DataSource: products or error
    DataSource-->>Gateway: product data or error
    Gateway-->>UseCase: product entities or errors
    UseCase->>Presenter: display output
    Presenter-->>View: update view model
```

The DummyJSON adapter assigns USD to its prices, preserving the example's existing assumption. The presenter formats the currency supplied with each product; price sorting assumes a single currency in the catalog.

#### Design principles

- Keep business rules independent of frameworks, drivers, and the UI. Source dependencies point only inward (frameworks and drivers depend on interface adapters, adapters on use cases, and use cases on entities), and an inner layer never knows an outer one, even though runtime calls cross outward through inner-owned interfaces.
- Put enterprise rules and invariants in entities and application behavior in use cases. Entities own their validation and are built only through their static `create`, with guards and `Result` failures; use cases coordinate one capability through an entity gateway and a presenter, receiving input data and producing output data.
- Let inner layers own the contracts. The entity slice defines the gateway contract and the use case boundaries define the presenter contract; outer layers implement them, so every runtime call that crosses a layer goes through an interface owned by the inner side: an input boundary into the use case and an output boundary out of it.
- Keep adapters as translators, not owners of business rules. Controllers invoke the interactor, presenters format output and failures for the view, and gateways convert data-source records into entities; adapters depend on use cases and entities, never on frameworks, React, or the design system.
- Treat frameworks and drivers as replaceable details. Views trigger controllers and hooks only wire the gateway, interactor, presenter, and controller, while data sources perform the I/O behind the gateway contract. Replacing DummyJSON changes the product provider's wiring, not the inner layers.
- Make slices independent and cohesive. A feature slice makes a change local to one capability, never imports another feature slice, has no entities of its own, and uses only the layers its capability requires; the shared model, state, and rules live in the entity slice, reached only through its `entities/<entity>-entity.ts` contract or its outer `index.ts` API.
- Make modules independent. A module bounds the blast radius of a change and the language of a context: it owns its slices, data, and vocabulary for one business capability area, never imports another module (not even its public API) and is composed with the others by the host through `index.ts`.
- Test the inner layers without React or I/O. Entities are checked through their guards and `create`, use cases run against test doubles for the gateway and presenter, and adapters are tested without a UI; then test adapters and data sources against doubles and stubs, which do not prove that a live API is available.
- Give each level one composition mechanism: modules through the host, slices through entity slices, and layers through inner-owned contracts. The same rules apply to every slice, so a reader who knows one slice knows them all (the recipe in [CONTRIBUTING.md](https://github.com/adbayb/clean-architecture/blob/main/CONTRIBUTING.md#how-to-add-a-module)).
- Apply the full layers only where the rules are worth protecting. They cost files and indirections on every capability; code that mostly validates, maps, and stores data may need none of that structure.

### Modules

Following the ["decompose by subdomain" pattern](https://microservices.io/patterns/decomposition/decompose-by-subdomain.html), a **modular architecture** has also been implemented to encapsulate and group all concerns from presentation to data per bounded context[^1]. This modular monolith approach enables decision autonomy within a module boundary[^2] and the creation of [self-contained systems](https://scs-architecture.org/) centered around business capabilities[^3].

Each module implements one business capability area.
The [folder structure](#folder-structure) above shows the web host, business modules, and shared kernel.

- A module owns its slices, its data, and its language, and exposes a public API only through its `index.ts` (the web host imports `catalog` and `bookmark` that way).
- A module never imports another module, neither its public API nor its internals: the host composes modules together.
- Modules can choose their own architecture[^2]. Every module here implements Clean Architecture, but a simpler module could use [flat slices](https://github.com/adbayb/vertical-slice-architecture) or [one hexagon](https://github.com/adbayb/hexagonal-architecture) behind the same `index.ts`. The lint rules and `architecture.test.ts` expect Clean slices everywhere, so adapt them first.
- The [`catalog` bounded context](https://deviq.com/domain-driven-design/bounded-context) provides product discovery and browsing.
- The [`bookmark` bounded context](https://deviq.com/domain-driven-design/bounded-context) manages bookmarked products.

#### Shared kernel

The [shared directory](https://github.com/adbayb/clean-architecture/tree/main/clean-architecture/src/shared) is organized by the same layers as a slice, so the same dependency rules apply to it and nothing can leak through a single flat entry point:

- `shared/entities`: the `Entity` and `ValueObject` base classes, guards, the `Result` type with its coded `DomainError`, and the id, price, and creation date value objects.
- `shared/use-cases`: the use case input, output, interactor, and boundary contracts.
- `shared/adapters`: the controller, presenter, view model, and data source contracts.
- `shared/frameworks`: technology helpers, each with its own entry point (`design-system` for the `@adbayb/design-system` UI components, `react` for dependency injection and the `Hook` contract, `data-sources` for the network data source base class).

There is no root `shared/index.ts`: each layer is imported through its own entry point, and a layer only imports the same or an inner kernel layer (an entity cannot import the `Presenter` contract, a use case cannot import the controller contract).
Only frameworks and hosts import `shared/frameworks`, like the `frameworks` layer of a slice.
The kernel does not depend on business modules or hosts.

The [shared kernel](https://deviq.com/domain-driven-design/shared-kernel) is not a Clean Architecture concept. It comes from domain-driven design, where it is one of the [sharing patterns between contexts and teams](https://github.com/ddd-crew/context-mapping?tab=readme-ov-file#shared-kernel): code and data common to several bounded contexts of the same domain. This example calls the entire `shared/` directory the shared kernel. Alongside domain value objects, it contains technical contracts and helpers outside that domain-driven design meaning.

Keep the shared kernel small and stable because changes require coordination with its consumers. Prefer local code or some duplication until consumers need the same semantics, and do not share a business model across contexts that use it differently. When a shared contract changes, check its consumers and their integration.

#### Interaction patterns

The patterns below are choices for this example. They keep feature slices and modules from importing one another; the [slice](#slices) and [layer](#layers) sections describe their contracts.

| Pattern (scope)                                                 | Use it for                                                 | Pros                                                         | Cons                                                                                              | Enforcement                                                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Entity slice as the shared seam** (slice to slice)            | Shared data and state in a module                          | Independent feature slices; one owner of the shared state    | Changes to the shared contract affect consumers; asynchronous refreshes can complete out of order | Lint and `architecture.test.ts`: only through `entities/<entity>-entity.ts` or its outer API |
| **Merge the slices** (slice to slice)                           | When no other pattern fits                                 | No cross-slice dependency; one place to change               | A wider use case may combine command and query intents, as `toggle-bookmark` does                 | Not enforceable (design decision)                                                            |
| **Host composition with a consumer-owned slot** (slice, module) | Placing one UI inside another                              | Neither side knows the other; the consumer owns the contract | Wiring repeated per host and can drift; wrong wiring fails late                                   | Lint and `architecture.test.ts` (no module or host imports); slot contract by convention     |
| **Mapping at the host** (module to module)                      | Data crossing a module boundary                            | Modules keep their own language; a model change stays local  | The host knows a bit of both modules; business rules there would escape the modules               | `architecture.test.ts` (host imports public APIs only); trivial mapping by convention        |
| **Shared kernel** (module to module)                            | Stable shared domain concepts or technical building blocks | One implementation, no duplication                           | Every change needs coordination with consumers; a growing shared kernel couples modules           | Lint and `architecture.test.ts` (entry points, no module imports); size by convention        |
| ~~Import a sibling feature slice~~ (slice to slice)             | Rejected in this example                                   | Simplest to write                                            | A change ripples into the other slice; the slice dependency graph grows                           | `architecture.test.ts`                                                                       |
| ~~Import another module~~ (module to module)                    | Rejected in this example                                   | No host wiring                                               | Same coupling at the context level; makes extracting a module harder                              | Lint and `architecture.test.ts`                                                              |
| ~~Global store or event bus~~ (any)                             | Rejected in this example                                   | Decoupled senders and receivers                              | Hidden coupling, implicit ordering, no static dependency to review                                | Not detectable (convention)                                                                  |

The in-memory bookmark data source invokes listeners synchronously after a change. Those listeners start asynchronous reads, so a view refresh can lag or finish out of order; the use cases guard against stale responses. This behavior belongs to this implementation, not to entity slices in general.

A direct dependency on a stable public contract can be simpler when the benefit outweighs coupling, but it would require relaxing this repository's current rules. Events can support independent reactions when eventual consistency is acceptable; they also need explicit delivery, duplicate-handling, and ordering decisions. Do not introduce a bus solely to avoid an import.

To choose: shared data or state inside a module goes through the entity slice; placing one slice's or module's UI inside another goes through a host slot; data crossing modules is mapped by the host. If nothing fits, consider whether the slices are one capability and whether combining command and query intents is acceptable.

#### Single-module applications

With only one identified module, omit the `modules/` level: a folder with a single child adds nesting without separating anything. Capabilities belong to the same module when they share a language, data, and an owner, and usually change together. A second module that is only planned does not count.

`src/shared/` is optional in a single-module application. Keep business models and rules shared by feature slices in an entity slice, and keep helpers local until multiple consumers need them. This example already depends on the layered `shared/` directory, so the flattened layout below retains it; a new application need not create one in advance.

Flattening removes the module level and its `index.ts`, not the slices or their layers:

```text
src/
  get-products/                    # Feature slice
    index.ts                       # Slice API
    use-cases/
    adapters/
    frameworks/react/
  product/                         # Entity slice
    index.ts                       # Slice API
    entities/
    adapters/
    frameworks/
      data-sources/
      react/
  shared/                          # Shared kernel, unchanged
  hosts/web/                       # Imports the index.ts of each slice
```

Adapt both checks, which locate slices under `modules/<module>/`. Update the path patterns in the lint configuration, exclude `hosts/` and `shared/` from the slice patterns, and let hosts import the `index.ts` of a slice. A pattern that matches nothing stops applying silently, so update the fixtures of `architecture.test.ts` too: they prove that each rule still detects a violation. When a second module is identified, move the slices into `modules/<module>/` and add its `index.ts`.

#### Separate packages as an alternative

This project keeps the hosts, shared kernel, and modules in one application package.
Modules organize the application by bounded context, while the application is deployed as one unit.

An alternative is to make the hosts, shared kernel, and each module separate workspace packages.

Packages make dependency declarations and public entry points explicit, and `exports` restricts package-name imports to the declared API.
They also allow separate builds and dependency manifests and can support ownership boundaries within or across teams.
However, packages require more workspace configuration, relative imports can still bypass package exports, and layer dependency rules need additional checks.

### Slices

A slice is a directory directly under a module that groups everything one concern needs, from presentation to data.
Drawing inspiration from [the Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/) and the package by [feature](https://phauer.com/2020/package-by-feature/)/[component](https://learning-notes.mistermicheels.com/architecture-design/reference-architectures/package-by-feature-or-component/) pattern, slices group **business features**[^3] and shared entities.
This organization helps [communicate the application's intent](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html) (screaming architecture) and keeps business components discoverable and cohesive.
There are two kinds of slices, told apart by their name:

| Kind              | Naming convention                 | Represents                                    | Examples                                            | Contains                                                                             |
| ----------------- | --------------------------------- | --------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Feature slice** | **Verb** phrase (`<verb>-<noun>`) | One capability or use case: what the app does | `get-products`, `view-bookmarks`, `toggle-bookmark` | `use-cases`, `adapters`, `frameworks/react`, and an `index.ts`                       |
| **Entity slice**  | Singular **noun** (`<entity>`)    | One entity and what is needed to reach it     | `product`, `bookmark`                               | `entities`, `adapters`, `frameworks/data-sources`, `frameworks/react`, an `index.ts` |

The verb tells the reader what the application does, and the noun tells what it manipulates.
Files are named after their slice: `get-products/use-cases/get-products-use-case.ts`, `product/entities/product-entity.ts`.
The directories inside a slice follow the [Clean Architecture layers](#layers).
The lint configuration labels both kinds of directory `slice`.

Slices follow these rules:

- A feature slice is independent: it never imports another feature slice.
- An entity slice holds the stable contract other slices depend on: the entity, its gateway contract, and the provider that constructs and shares the gateway.
- Slices expose `entities/<entity>-entity.ts` for inner-facing contracts and `index.ts` for the outer-facing API, including an entity slice's React provider and hook.
- Inner layers (`entities`, `use-cases`, `adapters`) reach a sibling slice only through its `entities/<entity>-entity.ts` file; React code may use a sibling entity slice's outer API, never another feature slice's.
- A feature slice needs only the layers its capability requires (no entities of its own: it uses its entity slice's).

### Layers

![Clean Architecture Layers](https://blog.cleancoder.com/uncle-bob/images/2012-08-13-the-clean-architecture/CleanArchitecture.jpg)

- [Enterprise business rules (entities)](https://github.com/adbayb/clean-architecture/tree/main/clean-architecture/src/modules/catalog/product/entities): Define domain entities, their validation, and the gateway contracts needed to access them. The product entity uses shared value objects for identity, creation date, and price.
- [Application business rules (use cases)](https://github.com/adbayb/clean-architecture/tree/main/clean-architecture/src/modules/catalog/get-products/use-cases): Coordinate application behavior through inner-owned contracts. The get-products interactor obtains products from a gateway and sends output to a presenter.
- [Interface adapters](https://github.com/adbayb/clean-architecture/tree/main/clean-architecture/src/modules/catalog/get-products/adapters): Translate between use cases and external representations. The controller invokes the interactor, the presenter formats its output for the view, and the [product gateway](https://github.com/adbayb/clean-architecture/tree/main/clean-architecture/src/modules/catalog/product/adapters) converts data-source records into entities.
- [Frameworks and drivers](https://github.com/adbayb/clean-architecture/tree/main/clean-architecture/src/modules/catalog/product/frameworks): Integrate external technologies, grouped by role: `react/` holds everything that imports React (views, hooks, providers) and `data-sources/` holds I/O implementations. The example uses a React view and provider and a DummyJSON network data source.
- [Hosts](https://github.com/adbayb/clean-architecture/tree/main/clean-architecture/src/hosts): Form the outermost layer, providing entry points and composing modules. Similar to the configurator in [Hexagonal Architecture](https://alistaircockburn.com/Hexagonal%20Budapest%2023-05-18.pdf), the host includes the main component described in the Clean Architecture book. It sits on the driver side, such as a web UI, CLI, or back-end server. The host is not depicted in the diagram above. Here, `hosts/web/index.tsx` starts `main.tsx`, which composes the module providers and views. Each React provider chooses its data source and constructs a shared gateway, while feature hooks wire presenters, use cases, and controllers. Replacing DummyJSON requires changing the product provider's wiring, not the inner layers.

The Clean Architecture dependency rule applies **inside every slice**: source dependencies point inward (frameworks and drivers, then interface adapters, then use cases, then entities), and an inner layer never knows an outer one.
Importing a file of the same layer, such as one framework file importing another, does not point the wrong way and is allowed.

| Layer                     | May import                                                              | Must not import                                       |
| ------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------- |
| `entities`                | Entities of its own slice, sibling entity contracts, `shared/entities`  | Use cases, adapters, frameworks, React, design system |
| `use-cases`               | Entities, `shared/{entities,use-cases}`                                 | Adapters, frameworks, React, design system            |
| `adapters`                | Use cases, entities, `shared/{entities,use-cases,adapters}`             | Frameworks, React, design system                      |
| `frameworks/data-sources` | Adapter contracts, entities, the shared kernel layers                   | React, design system                                  |
| `frameworks/react`        | Inner layers, own data sources, shared entry points, sibling slice APIs | Sibling data source internals and module barrels      |

Contracts are owned by the inner layer: the entity slice defines the gateway contract, the use case boundaries define the presenter contract, and the outer layers implement them.
Runtime calls cross outward through these interfaces while source dependencies point inward.

The gateway contract lives next to its entity, whereas the diagrams of the Clean Architecture book draw the data access interface beside the use cases. This is deliberate: feature slices never import each other, so a contract shared by several use cases needs a common inner owner, as with the repositories of Domain-Driven Design. The dependency rule holds either way.

The way layers are divided also affects accidental coupling. Putting all infrastructure in one source tree can let a web controller call a database adapter directly, bypassing application rules. Separate technology roles and enforce their boundaries to keep those calls behind use cases.

### Components

The building blocks follow the component diagram of the Clean Architecture book: the controller calls the use case through an input boundary, the use case presents through an output boundary, and it reaches data through a data access interface, so every runtime call that crosses a layer goes through an interface owned by the inner layer.

![Component diagram](https://github.com/user-attachments/assets/ab153b72-981b-428f-a2b2-fad515e3acf9)

| Diagram box                 | This repository                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------------- |
| View                        | React view in `frameworks/react`, which triggers the controller                                          |
| Controller                  | Class extending `Controller` in `adapters`                                                               |
| Input Data                  | `UseCaseInputData`                                                                                       |
| Input Boundary `<I>`        | `UseCaseInputBoundary`, implemented by the use case                                                      |
| Use Case Interactor         | Class extending `UseCaseInteractor` in `use-cases`                                                       |
| Output Data                 | `UseCaseOutputData`                                                                                      |
| Output Boundary `<I>`       | `UseCaseOutputBoundary`, implemented by the presenter                                                    |
| Presenter                   | Class extending `Presenter` in `adapters`                                                                |
| View Model                  | `ViewModel` in `adapters`                                                                                |
| Entities                    | Classes extending `Entity` in the entity slice's `entities`                                              |
| Data Access Interface `<I>` | `<Entity>EntityGatewayBoundary`, owned by the entity slice and implemented by the entity gateway         |
| Data Access                 | Class extending `EntityGateway` in `adapters`, which maps data transfer objects to entities (`toEntity`) |
| Database                    | Data source behind `DataSourceBoundary` in `frameworks/data-sources`                                     |

Used building blocks (including [DDD tactical patterns](https://vaadin.com/blog/ddd-part-2-tactical-domain-driven-design)):

- Entities and Value Objects: classes extending `Entity` and `ValueObject`, created by a static `create` method validated by guards, and failing with a `Result` instead of throwing. Two of them are equal only when they have the same type, then the same identity or value.
- Failures: every failed `Result` carries a `DomainError`, whose `code` is translated for users by the presenter (`formatFailure`) and whose technical message stays out of the view.
- Gateways (the repository role): inner-owned `EntityGatewayBoundary` contracts implemented in adapters by classes extending `EntityGateway` (which fixes their constructor to a `DataSourceBoundary`) that exchanges data transfer objects.
- Use cases: interactors extending the `UseCaseInteractor` base class (which fixes their constructor to an entity gateway and an output boundary), with input and output data, and presenting through an output boundary.
- Controllers, presenters, and view models: adapters extending the `Controller` and `Presenter` base classes (which fix their constructor to the use case input boundary and the view model change handler), and `ViewModel` types.
- Data sources, providers, hooks, and views: framework details. Hooks (typed with `Hook`) only wire the gateway, interactor, presenter, and controller; views trigger the controller.

#### Naming conventions

Paths below are relative to the slice directory. Component files extend the slice name with their role, in kebab-case:

| Component        | File                                                               | Example                                         |
| ---------------- | ------------------------------------------------------------------ | ----------------------------------------------- |
| Entity           | `entities/<entity>-entity.ts`                                      | `ProductEntity`                                 |
| Gateway contract | `entities/<entity>-entity.ts`                                      | `ProductEntityGatewayBoundary`                  |
| Use case         | `use-cases/<feature>-use-case.ts`                                  | `GetProductsInteractor`, `GetProductsInputData` |
| Controller       | `adapters/<feature>-controller.ts`                                 | `GetProductsController`                         |
| Presenter        | `adapters/<feature>-presenter.ts`                                  | `GetProductsPresenter`                          |
| View model       | `adapters/<feature>-view-model.ts`                                 | `GetProductsViewModel`                          |
| Gateway          | `adapters/<entity>-entity-gateway.ts`                              | `ProductEntityGateway`                          |
| Hook             | `frameworks/react/use-<feature>.ts`                                | `useGetProducts`                                |
| View             | `frameworks/react/<view>.tsx`                                      | `GetProductsView`, `BookmarkButton`             |
| Provider         | `frameworks/react/<entity>-entity-gateway-provider.tsx`            | `ProductEntityGatewayProvider`                  |
| Data source      | `frameworks/data-sources/<implementation>-<entity>-data-source.ts` | `DummyJsonProductDataSource`                    |
| Host             | `hosts/web/index.tsx`, `hosts/web/main.tsx`                        | `Main`                                          |
| Test             | Colocated `<name>.test.ts` or `<name>.test.tsx`                    | `get-products-controller.test.ts`               |

View files and components are named for their purpose (`BookmarkButton`, `BookmarksView`), and classes retain their role suffix (`Controller`, `Presenter`, `Gateway`, `Provider`, `DataSource`).

### Implementation choices

#### Development strategy

The continuous integration workflow installs the locked dependencies, then runs `pnpm build`, `pnpm check`, and `pnpm test`. Pull requests require a Conventional Commits subject and add a changeset for non-internal package changes.

##### Parallel work

The nested levels can reduce merge conflicts and coordination for multiple coding agents or contributors working on the same application. A feature slice gives one change a narrow, cohesive area; a module gives a larger change clear ownership and language; public entry points make integration points explicit.

Independent feature work stays within separate slices and can proceed without importing or editing another feature slice. Module work is integrated only through the host and public module APIs. Shared kernel changes and host composition are narrower by design but affect several consumers, so they need shared coordination and integration tests. Lint boundaries and `architecture.test.ts` catch cross-slice, cross-module, and inward-dependency violations before merge.

#### Testing strategy

Two tools check the rules above, except the interaction patterns whose enforcement is a convention or a design decision:

- The [Oxlint boundary rules](https://github.com/adbayb/clean-architecture/blob/main/oxlint.config.ts), based on [eslint-plugin-boundaries](https://github.com/javierbrea/eslint-plugin-boundaries), check layer direction, slice and module entry points, and the design system, restrict React and the design system to `frameworks/react`, and keep the inner layers (shared kernel included) free of packages and of I/O globals such as `fetch`. They check direct imports only: they do not follow dependencies through public barrels or analyze dynamically computed import paths.
- [`architecture.test.ts`](https://github.com/adbayb/clean-architecture/blob/main/clean-architecture/src/architecture.test.ts) is the single architecture test file, with three parts: it proves the lint rules on fixture files, it checks the slice conventions (file recipe, shared primitives, `frameworks` grouping, feature slices never importing each other) because the boundary plugin cannot tell a feature slice from an entity slice by path, and it checks the module, slice, and shared kernel interaction rules on the real import graph (static imports, re-exports, side-effect and dynamic imports), proving that each rule detects a violation.

Tests are colocated with the code they exercise. In each module, they cover the entity, gateway, data source, interactors, presenters, and controllers.
Interactor tests replace the gateway and the presenter with test doubles.
The DummyJSON data source tests stub `fetch`, so they do not prove that the live API is available.

##### Alternative boundary tools

Alternatives to `eslint-plugin-boundaries` include [Sheriff](https://github.com/sheriff-arch/sheriff), [dependency-cruiser](https://github.com/sverweij/dependency-cruiser), [Fallow](https://github.com/fallow-rs/fallow) (with care for nested zones), [ArchUnitTS](https://github.com/LukasNiessen/ArchUnitTS), [Oxlint or ESLint `no-restricted-imports`](https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-imports), and [eslint-plugin-import-x](https://github.com/un-ts/eslint-plugin-import-x), differing in whether they check exports and barrels, dependency graphs and cycles, zones, test-defined rules, or path restrictions.

Any option needs rules tailored to the layout and checks for aliases, relative paths, type-only imports, and dynamic imports.

#### Class-based and functional approaches

This implementation is **class-based**: every building block is a class extending a shared base class or implementing an inner-owned contract, and its dependencies are injected through the constructor. The base classes (`UseCaseInteractor`, `Controller`, `Presenter`, `EntityGateway`) own that constructor, so its signature is fixed by their type arguments exactly as the functional `*Factory` types fixed the factory arguments.
Clean Architecture does not require a particular programming paradigm: the layers and dependency rules stay the same with either style.
Classes have been favored because this repository is a reference implementation, and they make its rules more visible and harder to break:

- **The vocabulary maps one to one**: an interactor _implements_ an input boundary (through `UseCaseInteractor`), a presenter _implements_ an output boundary (through `Presenter`), a gateway _implements_ a contract, and an entity _extends_ `Entity`. The declaration states the role (`class GetProductsInteractor extends UseCaseInteractor`), so the code reads like the diagrams and translates directly to and from the Java, C#, or Kotlin examples of the literature.
- **Dependency inversion is declared, not inferred**: `extends` and `implements` check the contract, including the injected dependencies, where the class is written, and an error points at the class rather than at a distant call site.
- **Invariants cannot be bypassed**: a protected constructor (owned by `Entity` and `ValueObject`) makes the static `create` method, with its guards, the only way to build an entity or a value object. A structurally typed record can always be written by hand with the same shape and skip validation.
- **Identity is nominal**: `instanceof` tells entities and value objects apart from look-alike objects, and a class with private members is not assignable from an object literal.
- **State is explicit**: state kept across calls is a named `private` field (for example the last announcement of `ToggleBookmarkPresenter`) instead of a variable captured in a closure.
- **Conventions are checkable**: `architecture.test.ts` verifies each file's role by its `extends` or `implements` clause, which is a stable textual signal, and rejects what would bypass the base classes (a constructor in an entity, interactor, controller, presenter, or gateway; an entity without a static `create`).
- **Shared behavior has one home**: base classes (`Entity`, `ValueObject`, `UseCaseInteractor`, `Controller`, `Presenter`, `EntityGateway`, `NetworkDataSource`) carry equality, the injected dependencies, the required mappers, and the HTTP client, without a dedicated factory helper per kind of building block.
- **Tooling support**: editors navigate from a contract to its implementations, and dependencies are listed in one place, the base class type arguments.

Classes stay an implementation detail of the inner layers and the data sources: React components, hooks, and providers remain functions and only instantiate the classes.

The alternative is a **functional** implementation, where every building block is a factory function returning an object, with dependencies passed as arguments and state held in closures.
It matches common React and Vue patterns and needs less ceremony.
This repository used it before the class-based rewrite (for example commit [`d38fe0e`](https://github.com/adbayb/clean-architecture/tree/d38fe0e850952a4f51193320047bbd09141f775a)), with shared `*Factory` types and `create*Factory` helpers that no longer exist in the shared kernel.
That earlier version is preserved in the commit; the per-layer notes below summarize the current class shapes without reproducing the files.

##### Enforcement per layer

Each functional `*Factory` type fixed the arguments of a factory and the shape of the object it returned. The class-based implementation keeps both guarantees, through the base class signatures and contracts, checked by TypeScript, and through `architecture.test.ts` where a type cannot express the rule:

| Layer                      | Functional guarantee                                                                                                           | Class-based enforcement                                                                                                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Entities and value objects | `createEntityFactory` / `createValueObjectFactory`: the only way to build, returns a `Result`                                  | `extends Entity<Attributes>` / `ValueObject<Value>`, which own the protected constructor (so `new` fails outside the class and the attributes are fixed by the type argument); static `create`, no subclass constructor (checked by `architecture.test.ts` for entities) |
| Use cases                  | `UseCaseInteractorFactory`: receives the entity gateway (`extends EntityGatewayBoundary`) and the presenter of the output data | `extends UseCaseInteractor<InputData, OutputData, EntityGateway>`, which owns the constructor and an abstract `execute`                                                                                                                                                  |
| Controllers                | `ControllerFactory`: receives the input boundary of the use case                                                               | `extends Controller<InputData>`, which owns the constructor and an abstract `execute` returning `Promise<void>`                                                                                                                                                          |
| Presenters                 | `PresenterFactory`: receives the change handler of the view model                                                              | `extends Presenter<OutputData, ViewModel>`, which owns the constructor and an abstract `display`                                                                                                                                                                         |
| Entity gateways            | `EntityGatewayFactory`: receives the data source, returns the gateway boundary                                                 | `extends EntityGateway<DataSource, Dto>` (owns the constructor, requires `toEntity` from the data source DTO) and `implements <Entity>EntityGatewayBoundary`                                                                                                             |
| Data sources               | `createNetworkDataSourceFactory`: receives the HTTP client, returns the data source boundary                                   | `implements <Entity>DataSourceBoundary` (checked by `architecture.test.ts`), and `extends NetworkDataSource<Dto>` for a network API                                                                                                                                      |
| Hooks                      | `Hook`                                                                                                                         | `Hook` (unchanged: React code stays functional)                                                                                                                                                                                                                          |

The subclasses of `UseCaseInteractor`, `Controller`, `Presenter`, and `EntityGateway` declare no constructor (checked by `architecture.test.ts`): a constructor would accept extra dependencies, which a factory type did not allow.

##### Entities and value objects

Classes extending `ValueObject<Value>` or `Entity<Attributes>`, which own a protected constructor: the static `create` method returning a `Result` is the only way to build one (construction is the only place where invariants are checked). An entity keeps its attributes frozen in a protected `attributes` field and exposes them through getters (the name follows Evans' Domain-Driven Design and avoids React's `props`).

The earlier functional version used a factory built with `createEntityFactory` (and `createValueObjectFactory` for value objects), returning a plain object that carries its own `isEqualTo`:

```ts
export const createPriceValueObject = createValueObjectFactory<Result<PriceValueObject>, number>(
	(helpers, input) => {
		const failedGuard = Guard.against(Guard.mustBeNonNegativeNumber(input));

		if (failedGuard) {
			return failedGuard;
		}

		const valueObject: PriceValueObject = {
			isEqualTo: (value) => helpers.isEqualTo(valueObject, value),
			value: input,
		};

		return success(valueObject);
	},
);

export const createProductEntity = createEntityFactory<ProductEntity, ProductEntityInput>(
	(helpers, { id, title, price /* … */ }) => {
		// Guards, value objects, then:
		const entity: ProductEntity = {
			id: createIdValueObject(id),
			title,
			isEqualTo: (input) => helpers.isEqualTo(entity, input),
			// …
		};

		return success(entity);
	},
);
```

##### Use cases

Class extending the shared `UseCaseInteractor` base class, which implements the input boundary and owns the constructor: the type arguments fix the input data, the output data, and the entity gateway, so the interactor receives that gateway and a presenter of that output (the guarantee the functional factory type gave). Only `execute` is written.

The earlier functional version used a factory typed with `UseCaseInteractorFactory`, closing over its dependencies:

```ts
export const createGetProductsInteractor: UseCaseInteractorFactory<
	GetProductsInteractor,
	GetProductsInputData,
	GetProductsOutputData,
	ProductEntityGatewayBoundary
> = (entityGateway, presenter) => {
	return {
		async execute({ query, sort }) {
			const results = await entityGateway.getMany();

			presenter.display(/* filter by query, sort, and map entities to output data */);
		},
	};
};
```

##### Adapters (controllers, presenters, entity gateways)

Classes extending the shared `Controller`, `Presenter`, and `EntityGateway` base classes, which own the constructor (the injected use case, view model change handler, and data source are fixed by the type arguments); the entity gateway also implements the contract owned by the entity slice.

The earlier functional version used factories typed with `ControllerFactory`, `PresenterFactory`, and `EntityGatewayFactory`:

```ts
export const createGetProductsController: ControllerFactory<
	GetProductsController,
	GetProductsInputData
> = (useCase) => {
	return {
		async execute(input) {
			await useCase.execute(input);
		},
	};
};

export const createGetProductsPresenter: PresenterFactory<
	GetProductsPresenter,
	GetProductsOutputData,
	GetProductsViewModel
> = (onViewModelChange) => {
	return {
		display(input) {
			onViewModelChange(/* map output data to view model */);
		},
	};
};

export const createProductEntityGateway: EntityGatewayFactory<
	ProductEntityGatewayBoundary,
	ProductDataSourceBoundary
> = (dataSource) => {
	return {
		async getMany() {
			const output = await dataSource.readMany();

			return output.type === "failure"
				? [output]
				: output.payload.map((item) => this.toEntity(item));
		},
		toEntity(input) {
			return createProductEntity(input);
		},
	};
};
```

##### Frameworks (data sources, providers, hooks)

A class extending the shared `NetworkDataSource` base class, which owns the HTTP client and requires `toDto`, and implementing the data source contract of its entity slice, limited to the operations its gateway calls. Responses are `unknown` until `toDto` validates them, so a malformed item becomes a failure next to the valid ones. The provider and the hook stay functions: React components and hooks are functions, whatever the paradigm of the inner layers.

The earlier functional version used a data source factory built with `createNetworkDataSourceFactory`, which receives the HTTP client:

```ts
export const createProductDummyJsonDataSource = createNetworkDataSourceFactory<
	ProductDataSourceBoundary,
	ProductDummyJsonDataSourceDto
>("https://dummyjson.com/products/", (client) => {
	return {
		async readMany() {
			const result = await client.get<{ products: ProductDummyJsonDataSourceDto[] }>("/");

			return result.type === "failure"
				? result
				: success(result.payload.products.map((item) => this.toDto(item)));
		},
		// …
	};
});

// Wiring: factories called once per hook or provider.
const entityGateway = useMemo(
	() => createProductEntityGateway(createProductDummyJsonDataSource()),
	[],
);
const presenter = useMemo(() => createGetProductsPresenter(setViewModel), []);
```

##### Trade-offs

| Concern                 | Class-based (this implementation)                                                                                            | Functional                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Contracts               | Base classes fix the injected dependencies; `implements` checks the contract at the declaration                              | Factory types (`*Factory`) check the returned object       |
| Dependencies            | Constructor injection owned by the base class, kept in protected fields                                                      | Function arguments, kept in closures                       |
| State and encapsulation | Named `private` members on instances                                                                                         | Variables captured in closures                             |
| Invariants              | Protected base constructor: static `create` is the only way in                                                               | Any object literal of the same shape passes the type check |
| Identity                | Nominal (`instanceof`, private members)                                                                                      | Structural (duck-typed records)                            |
| Shared behavior         | Base classes (`Entity`, `ValueObject`, `UseCaseInteractor`, `Controller`, `Presenter`, `EntityGateway`, `NetworkDataSource`) | Higher-order factory helpers                               |
| `this` binding          | Methods must not be detached from their instance (use an arrow property when handing one over)                               | No `this` (except `this.toEntity` in object literals)      |
| Boilerplate             | Type arguments on `extends` (constructors live in the shared base classes)                                                   | Less ceremony, closer to React and Vue code                |

Both approaches keep the same slices, layers, and dependency rules; only the per-file convention checked by `architecture.test.ts` would differ (`extends` here, `*Factory` types in the functional style).
A functional style fits better in a product codebase where most code is React, building blocks rarely hold state, and brevity matters more than mirroring the literature. Whichever is chosen, use one style per codebase and enforce it.
Classes remain mandatory anyway when a library requires one, such as a custom [React error boundary](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary).

[^1]: In this repository, a [bounded context](https://martinfowler.com/bliki/BoundedContext.html) is implemented by one module, so a bounded context is equivalent to a module here. However, it's not always the case since [a bounded context is not strictly equivalent to a module](https://stackoverflow.com/a/77923055). Indeed, while a module is a technical-oriented concept that defines logical boundaries in the code, a [bounded context](https://deviq.com/domain-driven-design/bounded-context) is a business-oriented one (domain-driven design tactical pattern) that represents a [cohesive area of the business domain](https://ddd-practitioners.com/2023/03/07/the-difference-between-domains-subdomains-and-bounded-contexts/). A module is a technical enabler to implement a bounded context, which can contain one or multiple modules.

[^2]: By its standalone nature, a module enables more easily local decisions such as which architecture makes the most sense depending on the nature of the business and its complexity. For example, a module A with no or little business logic can implement a non-layered architecture (e.g. MVC, [transaction scripts](https://martinfowler.com/eaaCatalog/transactionScript.html), ...) while a module B with more extensive and complex business rules can use a [layered-like architecture to allow better separation of concerns](https://ddd-practitioners.com/home/glossary/layered-architecture/) (e.g. Clean Architecture, Onion Architecture, ...). In the repository, we're focusing on the clean architecture. Consequently, each module implements this architecture.

[^3]: A feature represents solution functionality that delivers business value while a capability represents larger solution functionality (generally a subdomain) grouping multiple features together in a cohesive way.

<br>

## 📚 Resources

- [Vertical Slice Architecture example](https://github.com/adbayb/vertical-slice-architecture) and [Hexagonal Architecture example](https://github.com/adbayb/hexagonal-architecture): a similar catalog, built with the same modules and a different inner structure.
- [Clean Architecture original blog post](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html).
- [Clean Architecture talk (video)](https://www.youtube.com/watch?v=Nsjsiz2A9mg).
- [Clean Architecture book summary](https://github.com/serodriguez68/clean-architecture/).
- [Domain-Driven Design tactical design and Clean Architecture (video)](https://www.youtube.com/watch?v=hf_XBb5cSoA).
- [Pull-based vs push-based approach managing use case output](https://softwareengineering.stackexchange.com/a/420360) or [why presenters (push-based) should be preferred to returned use case values (pull-based)](https://lukemorton.tech/articles/nuances-in-clean-architecture). TLDR; Communication from Controller to Presenter is meant to go through the application layer, making the Controller do part of the Presenters job is likely a domain/application leak.
- [Single responsibility principle and mixing presenter/controller](https://stackoverflow.com/questions/64415618/clean-architecture-controller-and-presenter-should-always-be-separate-classes-o). TLDR; Not mixing them allows better flexibility later if some other ways of displaying data (i.e. presenters) should be supported (Web, CLI, JSON, ...).
- [The "Real" Repository Pattern in Android](https://proandroiddev.com/the-real-repository-pattern-in-android-efba8662b754).

<br>

## ✍️ Contribution

We're open to new contributions. The [contributing guide](https://github.com/adbayb/clean-architecture/blob/main/CONTRIBUTING.md) covers the first contribution and [how to add a module](https://github.com/adbayb/clean-architecture/blob/main/CONTRIBUTING.md#how-to-add-a-module).

Commits and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org/), checked by the Git hooks and continuous integration. Directories and files follow the naming conventions described in [Slices](#slices) and [Components](#components). The [pull request template](https://github.com/adbayb/clean-architecture/blob/main/.github/PULL_REQUEST_TEMPLATE.md) asks for a description, screenshots, and resources.

<br>

## 📖 License

[MIT](https://github.com/adbayb/clean-architecture/blob/main/LICENSE "License MIT")

<br>
