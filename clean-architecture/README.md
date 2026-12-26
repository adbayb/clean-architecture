<br>
<div align="center">
    <h1>🏗️ Clean Architecture</h1>
    <strong>A clean architecture example to implement testable and evolutive enterprise applications</strong>
</div>
<br>
<br>

## ✨ Features

A TypeScript implementation of [the Clean Architecture specified by Robert C. Martin (Uncle Bob)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html).  
The Clean Architecture is an architectural pattern that enables the creation of loosely coupled and testable systems by enforcing a clear separation of concerns. This separation isolates the business rules from the details (such as frameworks and external dependencies like databases), making the system more maintainable and evolutive.

Following the ["decompose by subdomain" pattern](https://microservices.io/patterns/decomposition/decompose-by-subdomain.html), a **modular architecture** has also been implemented to encapsulate and group all concerns from presentation to data per bounded context[^1]. This modular monolith approach enables decision autonomy within a module boundary[^2] and the creation of [self-contained systems](https://scs-architecture.org/) centered around business capabilities[^3].

Furthermore, drawing inspiration from [the Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/) and the package by [feature](https://phauer.com/2020/package-by-feature/)/[component](https://learning-notes.mistermicheels.com/architecture-design/reference-architectures/package-by-feature-or-component/) pattern, top-level directories within a module group **business features**[^3] and shared entity slices.
In this codebase, a **feature slice** is a directory named with a verb for one capability, such as `get-products` or `toggle-bookmark`, and an **entity slice** is a directory named with a noun for an entity, such as `product` or `bookmark` (see [Slices](#slices)).
This organization helps [communicate the application's intent](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html) and keeps business components discoverable and cohesive.
Second-level directories follow the Clean Architecture layers; lint rules check their direct dependencies (see [Modules, slices, and layers](#modules-slices-and-layers)).

[^1]: In this repository, a [bounded context](https://martinfowler.com/bliki/BoundedContext.html) is implemented by one module, so a bounded context is equivalent to a module here. However, it's not always the case since [a bounded context is not strictly equivalent to a module](https://stackoverflow.com/a/77923055). Indeed, while a module is a technical-oriented concept that defines logical boundaries in the code, a [bounded context](https://deviq.com/domain-driven-design/bounded-context) is a business-oriented one (domain-driven design tactical pattern) that represents a [cohesive area of the business domain](https://ddd-practitioners.com/2023/03/07/the-difference-between-domains-subdomains-and-bounded-contexts/). A module is a technical enabler to implement a bounded context, which can contain one or multiple modules.

[^2]: By its standalone nature, a module enables more easily local decisions such as which architecture makes the most sense depending on the nature of the business and its complexity. For example, a module A with no or little business logic can implement a non-layered architecture (e.g. MVC, [transaction scripts](https://martinfowler.com/eaaCatalog/transactionScript.html), ...) while a module B with more extensive and complex business rules can use a [layered-like architecture to allow better separation of concerns](https://ddd-practitioners.com/home/glossary/layered-architecture/) (e.g. Clean Architecture, Onion Architecture, ...). In the repository, we're focusing on the clean architecture. Consequently, each module implements this architecture.

[^3]: A feature represents solution functionality that delivers business value while a capability represents larger solution functionality (generally a subdomain) grouping multiple features together in a cohesive way.

<br>

## 🏗️ Architecture

### Overview

The web host displays a catalog of products retrieved from [DummyJSON](https://dummyjson.com/).
The catalog module loads products and lets users search by title or brand and sort by price.
The get products use case receives the search query and the sort direction as input data, so each change runs it again: it reads the products through the entity gateway, filters and sorts them, and the presenter formats the result.
The bookmark module lets users toggle a bookmark on a product and view the bookmark list, where each bookmark can be toggled off, through an entity gateway.
The gateway uses an in-memory data source, so bookmarks are lost when the page is reloaded.

The following diagrams show runtime flows, not the direction of source-code dependencies.
Each participant is annotated with its layer.

When the catalog view loads (hooks only wire the view, controller, use case, and presenter, so they are not shown):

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

When a user toggles a bookmark, another bookmark view stays in sync through the entity slice's change notification, without importing the toggle slice:

```mermaid
sequenceDiagram
    participant Button as Bookmark button<br/>(frameworks/react)
    participant Controller as Controller<br/>(adapters)
    participant UseCase as Toggle bookmark use case<br/>(use-cases)
    participant Gateway as Bookmark gateway<br/>(adapters)
    participant DataSource as In-memory data source<br/>(frameworks/data-sources)
    participant Views as Other bookmark use cases<br/>(use-cases)
    participant Presenter as Presenter<br/>(adapters)

    Button->>Controller: execute (toggle)
    Controller->>UseCase: execute
    UseCase->>Gateway: getMany
    Gateway->>DataSource: readMany
    DataSource-->>Gateway: bookmark data
    Gateway-->>UseCase: bookmark entities
    UseCase->>Gateway: create or remove
    Gateway->>DataSource: create or delete
    DataSource-->>Gateway: notify the change
    Gateway-->>Views: notify the other use cases, which present again
    DataSource-->>Gateway: done or error
    Gateway-->>UseCase: result
    UseCase->>Presenter: display output
    Presenter-->>Button: update view model
```

The use case calls the gateway and presenter through interfaces owned by the inner layers.
Runtime calls can cross outward through these interfaces while source dependencies point inward.

### Modules

A module implements one business capability area, which is a [bounded context](https://martinfowler.com/bliki/BoundedContext.html) in this repository (see the footnotes).
The application is a single package containing a web host, business modules, and shared code:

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

- A module owns its slices, its data, and its language, and exposes a public API only through its `index.ts` (the web host imports `catalog` and `bookmark` that way).
- A module never imports another module, neither its public API nor its internals: the host composes modules together.
- Modules can choose their own architecture; every module here implements Clean Architecture (see the footnotes).

#### Shared code

The [shared directory](./src/shared/) is organized by the same layers as a slice, so the same dependency rules apply to it and nothing can leak through a single flat entry point:

- `shared/entities`: the `Entity` and `ValueObject` base classes, guards, the `Result` type with its coded `DomainError`, and the id, price, and creation date value objects.
- `shared/use-cases`: the use case input, output, interactor, and boundary contracts.
- `shared/adapters`: the controller, presenter, view model, and data source contracts.
- `shared/frameworks`: technology helpers, each with its own entry point (`design-system` for the `@adbayb/design-system` UI components, `react` for dependency injection and the `Hook` contract, `data-sources` for the network data source base class).

There is no root `shared/index.ts`: each layer is imported through its own entry point, and a layer only imports the same or an inner kernel layer (an entity cannot import the `Presenter` contract, a use case cannot import the controller contract).
Only frameworks and hosts import `shared/frameworks`, like the `frameworks` layer of a slice.
The kernel does not depend on business modules or hosts.
Its [README](./src/shared/README.md) describes the shared kernel concept; not everything in this directory is domain code.

### Slices

A slice is a directory directly under a module that groups everything one concern needs, from presentation to data.
There are two kinds, told apart by their name:

| Kind              | Naming convention                 | Represents                                    | Examples                                            | Contains                                                                             |
| ----------------- | --------------------------------- | --------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Feature slice** | **Verb** phrase (`<verb>-<noun>`) | One capability or use case: what the app does | `get-products`, `view-bookmarks`, `toggle-bookmark` | `use-cases`, `adapters`, `frameworks/react`, and an `index.ts`                       |
| **Entity slice**  | Singular **noun** (`<entity>`)    | One entity and what is needed to reach it     | `product`, `bookmark`                               | `entities`, `adapters`, `frameworks/data-sources`, `frameworks/react`, an `index.ts` |

The verb tells the reader what the application does ([screaming architecture](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html)), and the noun tells what it manipulates.
Files are named after their slice: `get-products/use-cases/get-products-use-case.ts`, `product/entities/product-entity.ts`.
The lint configuration labels both kinds of directory `slice`.

Slices follow these rules:

- A slice contains only the layer directories and its `index.ts`, and never imports the `index.ts` of a module, its own included.
- A feature slice is independent: it never imports another feature slice.
- An entity slice holds the stable contract other slices depend on: the entity, its gateway contract, and the provider that shares the gateway given by the host.
- Slices of a module are reached through two entry points: the `entities/<entity>-entity.ts` file for the inner-facing contract (types and entity class), and the slice `index.ts` for the outer API (views, providers, hooks).
- Inner layers (`entities`, `use-cases`, `adapters`) reach a sibling slice only through its `entities/<entity>-entity.ts` file; `frameworks/react` may also use a sibling **entity slice's** outer API (providers and hooks), never another feature slice's.
- A feature slice needs only the layers its capability requires (no entities of its own: it uses its entity slice's).

### Layers

![Clean Architecture Layers](https://blog.cleancoder.com/uncle-bob/images/2012-08-13-the-clean-architecture/CleanArchitecture.jpg)

- [Enterprise business rules (entities)](./src/modules/catalog/product/entities/): Define domain entities, their validation, and the gateway contracts needed to access them. The product entity uses shared value objects for identity, creation date, and price.
- [Application business rules (use cases)](./src/modules/catalog/get-products/use-cases/): Coordinate application behavior through inner-owned contracts. The get-products interactor obtains products from a gateway and sends output to a presenter.
- [Interface adapters](./src/modules/catalog/get-products/adapters/): Translate between use cases and external representations. The controller invokes the interactor, the presenter formats its output for the view, and the [product gateway](./src/modules/catalog/product/adapters/) converts data-source records into entities.
- [Frameworks and drivers](./src/modules/catalog/product/frameworks/): Integrate external technologies, grouped by role: `react/` holds everything that imports React (views, hooks, providers) and `data-sources/` holds I/O implementations. The example uses a React view and provider and a DummyJSON network data source.
- [Hosts](./src/hosts/): Form the outermost layer, providing entry points and composing the application. Similar to the configurator in [Hexagonal Architecture](https://alistaircockburn.com/Hexagonal%20Budapest%2023-05-18.pdf), the host includes the main component described in the Clean Architecture book. It sits on the driver side, such as a web UI, CLI, or back-end server, and wires the inner layers. The host is not depicted in the diagram above. Here, `hosts/web/index.tsx` is that main component: the only place that chooses the concrete data sources and constructs the gateways, which `main.tsx` hands to the providers. Replacing DummyJSON, or rendering the application over fakes, changes no module.

The Clean Architecture dependency rule applies **inside every slice**: source dependencies point inward (frameworks and drivers, then interface adapters, then use cases, then entities), and an inner layer never knows an outer one.
Importing a file of the same layer, such as one framework file importing another, does not point the wrong way and is allowed.

| Layer                     | May import                                                                     | Must not import                                       |
| ------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------- |
| `entities`                | Entities of its own slice, `shared/entities`                                   | Use cases, adapters, frameworks, React, design system |
| `use-cases`               | Entities, `shared/{entities,use-cases}`                                        | Adapters, frameworks, React, design system            |
| `adapters`                | Use cases, entities, `shared/{entities,use-cases,adapters}`                    | Frameworks, React, design system                      |
| `frameworks/data-sources` | Adapter contracts, entities, the shared kernel layers                          | React, design system                                  |
| `frameworks/react`        | Every inner layer of the slice, every shared kernel layer, `shared/frameworks` | Data sources, other feature slices, module `index.ts` |

Contracts are owned by the inner layer: the entity slice defines the gateway contract, the use case boundaries define the presenter contract, and the outer layers implement them.
Runtime calls cross outward through these interfaces while source dependencies point inward.

The gateway contract lives next to its entity, whereas the diagrams of the Clean Architecture book draw the data access interface beside the use cases. This is deliberate: feature slices never import each other, so a contract shared by several use cases needs a common inner owner, as with the repositories of Domain-Driven Design. The dependency rule holds either way.

### Modules, slices, and layers

#### Differences

Modules, slices, and layers are three nested scopes, each with its own question and its own dependency rule:

| Scope      | Groups                                               | Answers the question                  | Public entry point                                           | Dependency rule                                                                            | Example                                        |
| ---------- | ---------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| **Module** | Slices of one business capability area               | "Which part of the business is this?" | `modules/<module>/index.ts`                                  | Modules never import each other; the host composes them                                    | `catalog`, `bookmark`                          |
| **Slice**  | Everything needed by one capability or one entity    | "What does the application do?"       | `index.ts` (outer) and `entities/<entity>-entity.ts` (inner) | Feature slices never import each other; they share only through an entity slice's contract | `toggle-bookmark`, `get-products`, `product`   |
| **Layer**  | Code with the same abstraction level, inside a slice | "How is this capability built?"       | Layer directories (no public entry point)                    | The Clean Architecture dependency rule: source dependencies only point inward              | `use-cases/`, `adapters/`, `frameworks/react/` |

The rules are independent and do not substitute for each other: a slice importing another slice can still respect the layer direction, and a slice can be perfectly independent while breaking layer direction.

#### Synergies

```text
                                      host: composes the modules through their public APIs
                                                                ▼
              ┌───────────────────────────────────────┐ ┌─────────────────────────────────────────────────────────┐
              │ module: catalog                       │ │ module: bookmark                                        │
              │ ┌─────────────────┬─────────────────┐ │ │ ┌─────────────────┬─────────────────┬─────────────────┐ │
              │ │  get-products   │     product     │ │ │ │ toggle-bookmark │ view-bookmarks  │    bookmark     │ │
              │ ├─────────────────┼─────────────────┤ │ │ ├─────────────────┼─────────────────┼─────────────────┤ │
frameworks    │ │        ■        │        ■        │ │ │ │        ■        │        ■        │        ■        │ │   ▲
adapters      │ │        ■        │        ■        │ │ │ │        ■        │        ■        │        ■        │ │   │ layers: source
use-cases     │ │        ■        │                 │ │ │ │        ■        │        ■        │                 │ │   │ dependencies point
entities      │ │                 │        ■        │ │ │ │                 │                 │        ■        │ │   │ inward, per slice
              │ └─────────────────┴─────────────────┘ │ │ └─────────────────┴─────────────────┴─────────────────┘ │
              └───────────────────────────────────────┘ └─────────────────────────────────────────────────────────┘
                                                                ▲
                                   shared kernel: entities, use-cases, adapters layers, and shared/frameworks
```

Read it from the outside in: the host composes **modules** (outer boxes), each module contains independent **slices** (columns, `■` marks the layers a slice has), and each slice is built from **layers** (rows) whose source dependencies point inward.
An entity slice such as `bookmark` has no use cases, and a feature slice has no entities of its own.

- Modules bound the blast radius of a change and the language of a context; slices make a change local to one capability; layers keep each slice's business rules independent of its technology.
- Slices give layers their meaning: the same rules apply to every slice, so a reader who knows one slice knows them all (the recipe in [CONTRIBUTING.md](../CONTRIBUTING.md#how-to-add-a-module)).
- Layers give slices their testability: use cases and adapters are tested without React or I/O, so slices can be composed freely.
- Modules compose through the host, slices through entity slices, layers through inner-owned contracts: each scope has one composition mechanism.

#### Interaction patterns

Each scope has only the patterns below; each keeps the scopes' members independent of one another.

| Pattern (scope)                                                 | Use it for                           | Pros                                                         | Cons                                                                                                                   | Enforcement                                                                                  |
| --------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **Entity slice as the shared seam** (slice to slice)            | Shared data and state in a module    | Independent feature slices; one owner of the shared state    | A stable, costly-to-change dependency that must stay small; notifications are eventually consistent (ordering matters) | Lint and `architecture.test.ts`: only through `entities/<entity>-entity.ts` or its outer API |
| **Merge the slices** (slice to slice)                           | When no other pattern fits           | No cross-slice dependency; one place to change               | Wider use case input and loss of strict CQS (`toggle-bookmark` reads and changes state); slice grows                   | Not enforceable (design decision)                                                            |
| **Host composition with a consumer-owned slot** (slice, module) | Placing one UI inside another        | Neither side knows the other; the consumer owns the contract | Wiring repeated per host and can drift; wrong wiring fails late                                                        | Lint and `architecture.test.ts` (no module or host imports); slot contract by convention     |
| **Mapping at the host** (module to module)                      | Data crossing a module boundary      | Modules keep their own language; a model change stays local  | The host knows a bit of both modules; business rules there would escape the modules                                    | `architecture.test.ts` (host imports public APIs only); trivial mapping by convention        |
| **Shared kernel** (module to module)                            | Generic, domain-free building blocks | One implementation, no duplication                           | Every change needs sync with all consumers; a growing kernel couples modules                                           | Lint and `architecture.test.ts` (entry points, no module imports); size by convention        |
| ~~Import a sibling feature slice~~ (slice to slice)             | Rejected                             | Simplest to write                                            | A change ripples into the other slice; the slice dependency graph grows                                                | `architecture.test.ts`                                                                       |
| ~~Import another module~~ (module to module)                    | Rejected                             | No host wiring                                               | Same coupling at the context level; prevents extracting a module                                                       | Lint and `architecture.test.ts`                                                              |
| ~~Global store or event bus~~ (any)                             | Rejected                             | Decoupled senders and receivers                              | Hidden coupling, implicit ordering, no static dependency to review                                                     | Not detectable (convention)                                                                  |

To choose: shared data or state inside a module goes through the entity slice; placing one slice's or module's UI inside another goes through a host slot; data crossing modules is mapped by the host; if nothing feels natural, the slices are probably one capability (accepting the loss of strict CQS).

All the rules above are checked by two tools:

- The [Oxlint boundary rules](../oxlint.config.ts) check layer direction, slice and module entry points, and the design system, restrict React and the design system to `frameworks/react`, and keep the inner layers (shared kernel included) free of packages and of the common I/O globals such as `fetch` (a list, not a proof of purity). They check direct imports only: they do not follow dependencies through public barrels or analyze dynamically computed import paths.
- [`architecture.test.ts`](./src/architecture.test.ts) is the single architecture test file, with three parts: it proves the lint rules on fixture files, it checks the slice conventions (file recipe, shared primitives, `frameworks` grouping, feature slices never importing each other) because the boundary plugin cannot tell a feature slice from an entity slice by path, and it checks the module, slice, and shared kernel interaction rules on the real import graph (static imports, re-exports, side-effect and dynamic imports), proving that each rule detects a violation.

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
- Use cases: interactors extending the `UseCaseInteractor` base class (which fixes their constructor to their named dependencies, one or several entity gateways and any other port, and to the output boundary), with input and output data, and presenting through an output boundary.
- Controllers, presenters, and view models: adapters extending the `Controller` and `Presenter` base classes (which fix their constructor to the use case input boundary and the view model change handler), and `ViewModel` types.
- Data sources, providers, hooks, and views: framework details. Hooks (typed with `Hook`) only wire the gateway, interactor, presenter, and controller; views trigger the controller.

<br>

## 💬 Miscellaneous

### Onion, hexagonal, clean architecture and domain-driven design… what're the differences?

- [Hexagonal architecture](https://alistair.cockburn.us/hexagonal-architecture/) by Alistair Cockburn in 2005: it introduces a kind of plugin architecture with a ports and adapters architecture so that external and internal hexagon are not tightly coupled.
- [Onion architecture](https://jeffreypalermo.com/2008/07/the-onion-architecture-part-1/) by Jeffrey Palermo in 2008: it defines several layers within and outside the hexagon with clear responsibilities and dependency direction.
- [Clean architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html) by Uncle Bob in 2012: it tries to mix the best of all previous architectures with some subtle semantic differences ("domain model" becomes "entity", …). It puts use cases in the center of the application making it screamingly clear what the application does.

Though these architectures all vary in their details, they're very similar: same objective (separation of concerns) by dividing the software into layers (each has at least one layer for the business logic and other for the externals).

They're means (architecture patterns) that can be used to design concretely domain-driven system (tactical domain-driven design).

### How the number of layers can impact accidental coupling?

Simon Brown explains it well in "The Missing Chapter", the chapter he wrote for Uncle Bob's book. To quote him directly:

A simpler approach that some people follow for their ports and adapters code is to have just two source code trees:

- Domain code (the "inside")
- Infrastructure code (the "outside")

This maps on nicely to the diagram (Figure 34.9) that many people use to summarize the ports and adapters architecture, and there is a compile-time dependency from the infrastructure to the domain:

![Hexagonal layers](https://github.com/user-attachments/assets/bb4c1ee7-7cfc-476a-bf02-9cad00f1bd32)

This approach to organizing source code will also work, but be aware of the potential trade-off.  
It’s what I call the "Périphérique antipattern of ports and adapters". The city of Paris, France, has a ring road called the Boulevard Périphérique, which allows you to circumnavigate Paris without entering the complexities of the city.  
Having all of your infrastructure code in a single source code tree means that it’s potentially possible for infrastructure code in one area of your application (e.g., a web controller) to directly call code in another area of your application (e.g., a database repository), without navigating through the domain. This is especially true if you’ve forgotten to apply appropriate access modifiers to that code.

### Why classes, and what would a functional implementation look like?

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
This repository used it before the class-based rewrite (for example commit `d38fe0e`), with shared `*Factory` types and `create*Factory` helpers that no longer exist in the shared kernel.
The functional samples below illustrate that earlier version and its contracts, not the current ones.
Here is how the same building blocks look in each layer in both styles (the `catalog` module is used as the example).

#### Enforcement per layer

Each functional `*Factory` type fixed the arguments of a factory and the shape of the object it returned. The class-based implementation keeps both guarantees, through the base class signatures and contracts, checked by TypeScript, and through `architecture.test.ts` where a type cannot express the rule:

| Layer                      | Functional guarantee                                                                                                           | Class-based enforcement                                                                                                                                                                                                                                                  |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Entities and value objects | `createEntityFactory` / `createValueObjectFactory`: the only way to build, returns a `Result`                                  | `extends Entity<Attributes>` / `ValueObject<Value>`, which own the protected constructor (so `new` fails outside the class and the attributes are fixed by the type argument); static `create`, no subclass constructor (checked by `architecture.test.ts` for entities) |
| Use cases                  | `UseCaseInteractorFactory`: receives the entity gateway (`extends EntityGatewayBoundary`) and the presenter of the output data | `extends UseCaseInteractor<InputData, OutputData, Dependencies>`, which owns the constructor and an abstract `execute`                                                                                                                                                   |
| Controllers                | `ControllerFactory`: receives the input boundary of the use case                                                               | `extends Controller<InputData>`, which owns the constructor and an abstract `execute` returning `Promise<void>`                                                                                                                                                          |
| Presenters                 | `PresenterFactory`: receives the change handler of the view model                                                              | `extends Presenter<OutputData, ViewModel>`, which owns the constructor and an abstract `display`                                                                                                                                                                         |
| Entity gateways            | `EntityGatewayFactory`: receives the data source, returns the gateway boundary                                                 | `extends EntityGateway<DataSource, Dto>` (owns the constructor, requires `toEntity` from the data source DTO) and `implements <Entity>EntityGatewayBoundary`                                                                                                             |
| Data sources               | `createNetworkDataSourceFactory`: receives the HTTP client, returns the data source boundary                                   | `implements <Entity>DataSourceBoundary` (checked by `architecture.test.ts`), and `extends NetworkDataSource<Dto>` for a network API                                                                                                                                      |
| Hooks                      | `Hook`                                                                                                                         | `Hook` (unchanged: React code stays functional)                                                                                                                                                                                                                          |

The subclasses of `UseCaseInteractor`, `Controller`, `Presenter`, and `EntityGateway` declare no constructor (checked by `architecture.test.ts`): a constructor would accept extra dependencies, which a factory type did not allow.

#### Entities and value objects

Classes extending `ValueObject<Value>` or `Entity<Attributes>`, which own a protected constructor: the static `create` method returning a `Result` is the only way to build one (construction is the only place where invariants are checked). An entity keeps its attributes frozen in a protected `attributes` field and exposes them through getters (the name follows Evans' Domain-Driven Design and avoids React's `props`):

```ts
export class PriceValueObject extends ValueObject<number> {
	public static create(input: number): Result<PriceValueObject> {
		const failedGuard = Guard.against(Guard.mustBeNonNegativeNumber(input));

		return failedGuard ?? success(new PriceValueObject(input));
	}
}

export class ProductEntity extends Entity<ProductEntityAttributes> {
	public get title() {
		return this.attributes.title;
	}
	// …

	public static create(input: ProductEntityInput): Result<ProductEntity> {
		// Guards, value objects, then `success(new ProductEntity({ id, title, price /* … */ }))`
	}
}
```

Functional alternative: a factory built with `createEntityFactory` (and `createValueObjectFactory` for value objects), returning a plain object that carries its own `isEqualTo`:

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

#### Use cases

Class extending the shared `UseCaseInteractor` base class, which implements the input boundary and owns the constructor: the type arguments fix the input data, the output data, and the named dependencies, so the interactor can only receive those and a presenter of that output (the guarantee the functional factory type gave). A use case needing more contracts (a second gateway, a clock) names them in the same type argument. Only `execute` is written:

```ts
export class GetProductsInteractor extends UseCaseInteractor<
	GetProductsInputData,
	GetProductsOutputData,
	{ productEntityGateway: ProductEntityGatewayBoundary }
> {
	public async execute({ query, sort }: GetProductsInputData) {
		const results = await this.dependencies.productEntityGateway.getMany();

		this.presenter.display(/* filter by query, sort, and map entities to output data */);
	}
}
```

Functional alternative: a factory typed with `UseCaseInteractorFactory`, closing over its dependencies:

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

#### Adapters (controllers, presenters, entity gateways)

Classes extending the shared `Controller`, `Presenter`, and `EntityGateway` base classes, which own the constructor (the injected use case, view model change handler, and data source are fixed by the type arguments); the entity gateway also implements the contract owned by the entity slice:

```ts
export class GetProductsController extends Controller<GetProductsInputData> {
	public async execute(input: GetProductsInputData) {
		await this.useCase.execute(input);
	}
}

export class GetProductsPresenter extends Presenter<GetProductsOutputData, GetProductsViewModel> {
	public display(input: GetProductsOutputData) {
		this.onViewModelChange(/* map output data to view model */);
	}
}

export class ProductEntityGateway
	extends EntityGateway<ProductDataSourceBoundary, ProductDataSourceBoundaryDto>
	implements ProductEntityGatewayBoundary
{
	public async getMany() {
		const results = await this.dataSource.readMany();

		return results.map((result) =>
			result.type === "failure" ? result : this.toEntity(result.payload),
		);
	}

	protected toEntity(input: ProductDataSourceBoundaryDto) {
		return ProductEntity.create(input);
	}
}
```

Functional alternative: factories typed with `ControllerFactory`, `PresenterFactory`, and `EntityGatewayFactory`:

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

#### Frameworks (data sources, providers, hooks)

A class extending the shared `NetworkDataSource` base class, which owns the HTTP client and requires `toDto`, and implementing the data source contract of its entity slice, limited to the operations its gateway calls. Responses are `unknown` until `toDto` validates them, so a malformed item becomes a failure next to the valid ones. The provider and the hook stay functions: React components and hooks are functions, whatever the paradigm of the inner layers.

```ts
export class ProductDummyJsonDataSource
	extends NetworkDataSource<ProductDataSourceBoundaryDto>
	implements ProductDataSourceBoundary
{
	public constructor() {
		super("https://dummyjson.com/products/");
	}

	public async readMany() {
		const result = await this.client.get("/?limit=0");

		// Return the failure or check the list, then map each item with `this.toDto(item)`.
	}

	protected toDto(input: unknown) {
		// Validate the input, then return a `Result` of the data transfer object.
	}
}

// Wiring: the host creates the gateway once, a hook creates its presenter.
const productEntityGateway = new ProductEntityGateway(new ProductDummyJsonDataSource());
const presenter = useMemo(() => new GetProductsPresenter(setViewModel), []);
```

Functional alternative: a data source factory built with `createNetworkDataSourceFactory`, which receives the HTTP client:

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

#### Trade-offs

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

### Could the modular monolith use separate packages?

This project keeps the hosts, shared code, and modules in one application package.
It is a modular monolith: modules organize the application by bounded context, while the application is deployed as one unit.
The [Oxlint configuration](../oxlint.config.ts) uses [eslint-plugin-boundaries](https://github.com/javierbrea/eslint-plugin-boundaries) to enforce module and slice boundaries and check direct imports against Clean Architecture's layer dependency rules.
Inner layers access another slice's entities through its `entities/<entity>-entity.ts` file, rather than its outer-layer entry point.
These checks do not analyze dependencies hidden behind public barrels or dynamic import paths computed at runtime.

An alternative is to make the hosts, shared code, and each module separate workspace packages:

```text
hosts/web/
modules/
  catalog/
  shared/
```

Packages make dependency declarations and public entry points explicit, and `exports` restricts package-name imports to the declared API.
They also allow separate builds and dependency manifests and can support ownership boundaries within or across teams.
However, packages require more workspace configuration, relative imports can still bypass package exports, and layer dependency rules need additional checks.

Alternatives to `eslint-plugin-boundaries` for checking architecture boundaries and dependency rules include:

- [Sheriff](https://github.com/sheriff-arch/sheriff): detects barrel-based modules and checks public exports; tags and dependency rules must be configured for layer direction.
- [dependency-cruiser](https://github.com/sverweij/dependency-cruiser): checks a dependency graph against custom rules and detects cycles.
- [Fallow](https://github.com/fallow-rs/fallow): checks boundary zones and cycles alongside broader code-quality analysis; files belong to one zone, so nested boundaries need care.
- [ArchUnitTS](https://github.com/LukasNiessen/ArchUnitTS): defines dependency and cycle rules as architecture tests, run with a test framework rather than the linter.
- [Oxlint or ESLint `no-restricted-imports`](https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-imports): restricts import paths, but needs per-scope patterns for architectural rules.
- [eslint-plugin-import-x](https://github.com/un-ts/eslint-plugin-import-x): provides path-resolved `no-restricted-paths` zones for forbidden dependencies.

Any option needs rules tailored to the layout and checks for aliases, relative paths, type-only imports, and dynamic imports.

<br>

## 📚 Resources

- [Clean Architecture original blog post](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html).
- [Clean Architecture talk (video)](https://www.youtube.com/watch?v=Nsjsiz2A9mg).
- [Clean Architecture book summary](https://github.com/serodriguez68/clean-architecture/).
- [Domain-Driven Design tactical design and Clean Architecture (video)](https://www.youtube.com/watch?v=hf_XBb5cSoA).
- [Pull-based vs push-based approach managing use case output](https://softwareengineering.stackexchange.com/a/420360) or [why presenters (push-based) should be preferred to returned use case values (pull-based)](https://lukemorton.tech/articles/nuances-in-clean-architecture). TLDR; Communication from Controller to Presenter is meant to go through the application layer, making the Controller do part of the Presenters job is likely a domain/application leak.
- [Single responsibility principle and mixing presenter/controller](https://stackoverflow.com/questions/64415618/clean-architecture-controller-and-presenter-should-always-be-separate-classes-o). TLDR; Not mixing them allows better flexibility later if some other ways of displaying data (i.e. presenters) should be supported (Web, CLI, JSON, ...).
- [The "Real" Repository Pattern in Android](https://proandroiddev.com/the-real-repository-pattern-in-android-efba8662b754).

<br>

## ✍️ Contribution

We're open to new contributions, you can find more details [here](https://github.com/adbayb/clean-architecture/blob/main/CONTRIBUTING.md).

<br>

## 📖 License

[MIT](https://github.com/adbayb/clean-architecture/blob/main/LICENSE "License MIT")

<br>
