# Migrating from Effect v3 to Effect v4

> **Note:** If you run into a migration issue this guide doesn't cover, let us
> know on [Discord](https://discord.gg/effect-ts) or open an
> [issue](https://github.com/Effect-TS/effect/issues).

## Background

Effect v4 is a major release with structural and organizational changes across
the ecosystem. The core programming model — `Effect`, `Layer`, `Schema`,
`Stream`, etc. — remains the same, but how packages are organized, versioned,
and imported has changed significantly.

### Versioning

Effect v4 packages ship together with the same version number. Use the same version for `effect` and its
`@effect/*` packages. Check the release in [`SKILL.md`](../SKILL.md).

### Package Consolidation

Many previously separate packages have been merged into the core `effect`
package. Functionality from `@effect/platform`, `@effect/rpc`,
`@effect/cluster`, and others now lives directly in `effect`.

Packages that remain separate are platform-specific, provider-specific, or
technology-specific:

- `@effect/platform-*` — platform packages
- `@effect/sql-*` — SQL driver packages
- `@effect/ai-*` — AI provider packages
- `@effect/opentelemetry` — OpenTelemetry integration
- `@effect/atom-*` — framework-specific atom bindings
- `@effect/ui-native`, `@effect/ui-opentui`, and `@effect/ui-devtools` for Effect UI hosts and tooling
- `@effect/vitest` — Vitest testing utilities

These packages must be bumped to matching v4 versions alongside `effect`.

### Unstable Module System

v4 includes **unstable modules** under `effect/*` import paths. Their paths no
longer contain an `unstable` segment, but their API documentation is marked
with `@stability unstable`.

`@stability unstable` means an API may receive breaking changes in minor
releases. `@stability experimental` means it may receive breaking changes
across patch versions. `@stability stable` and APIs without a stability tag
follow strict semver. Every module and directly importable export declares its
stability explicitly. Check package-specific modules too: platform and driver APIs are unstable,
and the native and terminal Effect UI hosts are experimental.

APIs that expose a third-party dependency are also marked `@stability
unstable`, because that dependency's own releases can change them. This covers
accessors to underlying clients (for example `NodeRedis`'s `client` and `use`),
options typed as the dependency's options, and re-exports such as
`@effect/platform-node/Undici`. It includes the generated provider schemas in
the `@effect/ai-*` packages and the `@effect/opentelemetry` integration.

Imports using `effect/unstable/<module>` must drop the `unstable` segment.
For example, replace `effect/unstable/http` with `effect/http` and
`effect/unstable/ai/LanguageModel` with `effect/ai/LanguageModel`. There
are no compatibility exports for the old paths.

Check the `@stability` tag on the import you use. For example, `effect/chat` and `effect/jose` are unstable.
`effect/protobuf` is experimental.

### Performance and Bundle Size

The fiber runtime has been rewritten for reduced memory overhead and faster
execution. The core `effect` package supports aggressive tree-shaking. A
minimal Effect program bundles to 7.1 kB (minified + gzipped).

---

## Migration Guides

### Import and API Rename Maps

- [v3 to v4 Import and API Rename Maps](./v3-to-v4.md)

### Core

- [Services: `Context.Tag` → `Context.Service`](./services.md)
- [Cause: Flattened Structure](./cause.md)
- [Error Handling: `catch*` Renamings](./error-handling.md)
- [Forking: Renamed Combinators and New Options](./forking.md)
- [Effect Subtyping Changes](./yieldable.md)
- [Generators: `Effect.gen` Passing `this`](./generators.md)
- [Fiber Keep-Alive: Automatic Process Lifetime Management](./fiber-keep-alive.md)
- [Layer Memoization Across `Effect.provide` Calls](./layer-memoization.md)
- [FiberRef: `FiberRef` → `Context.Reference`](./fiberref.md)
- [Runtime: `Runtime<R>` Removed](./runtime.md)
- [Scope](./scope.md)
- [Equality](./equality.md)

### Modules

- [Schema v4 Migration Guide](./schema.md)
