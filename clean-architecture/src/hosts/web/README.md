<br>
<div align="center">
    <h1>🏗️ Clean Architecture</h1>
    <strong>The web host</strong>
</div>
<br>
<br>

## ✨ Features

The web host is the composition root of the application:

- `index.tsx` is the runtime entry point: it mounts `Main` in the page.
- `main.tsx` nests the providers and views of the modules, and renders the bookmark button in the slot that each view declares.

It imports each module through its `index.ts` and holds no business rule. See [Layers](https://github.com/adbayb/clean-architecture/blob/main/clean-architecture/README.md#layers) for its place in the architecture.
