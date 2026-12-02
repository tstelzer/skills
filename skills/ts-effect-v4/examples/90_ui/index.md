## Building user interfaces with `effect/ui`

Define component props, model, messages, and events with Schema. Keep `init`, `update`, and `view` pure.
Describe work with commands and subscriptions; the host runs it. Use queries for data and layers for services.
The core (`effect/ui`) and browser host (`effect/ui/html`) are unstable.

Enable `strict` and `exactOptionalPropertyTypes` for component type inference. The examples share a notes app:
`#domain/*` imports refer to `./fixtures/domain/*.ts`, and `#queries/*` to `./fixtures/queries/*.ts`.
When copying an example, map those aliases or replace them with relative imports.

- [Component basics](./01_basics/LLMS.md): write a model, handle messages, and run commands.
- [Composition](./02_composition/LLMS.md): children, layers, slots, and lazy components.
- [Headless components](./03_headless/LLMS.md): separate behavior from the view that draws it.
- [Data](./04_data/LLMS.md): query services, stream queries, and writes.
- [State](./05_state/LLMS.md): choose who owns a value, share it, and restore it from history.
- [Forms](./06_forms/LLMS.md): validation, secret fields, and file input.
- [Browser](./07_browser/LLMS.md): DOM mounts, events, canvas, and custom elements.
- [Routing](./08_routing/LLMS.md): typed routes and view transitions.
- [Server rendering](./09_server/LLMS.md): render HTML, hydrate it, and serve Markdown.
- [Testing](./10_testing/LLMS.md): test updates with `Story`, rendered views with `Scene`, and interactions with `Play`.
- [Component kit](./11_kit/LLMS.md): accessible controls, dialogs, and toasts.
- [Other hosts and devtools](./12_hosts/LLMS.md): share logic across `effect/ui/html`, `@effect/ui-opentui`
  and `@effect/ui-native`. Use `@effect/ui-devtools` to inspect the message log.
