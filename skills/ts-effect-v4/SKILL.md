---
name: ts-effect-v4
description: Effect v4 handbook for effect@4.2.0 and matching platform, SQL, AI, UI, and testing packages.
---

# Effect v4

## Reference snapshot

- Repository: `Effect-TS/effect`
- Release: `effect@4.2.0`
- Commit: `b16fde22dd9ade441a56c0b05006b171cf3a31a8`
- Package: `effect@4.2.0`

Read source at the tag with `git -C references/effect show effect@4.2.0:<path>`.
Check the installed package's `exports` for import paths and its `.d.ts` files for API names and types.
For an app on 4.1, start with the [4.2 upgrade notes][upgrade]. Read the [core changelog][changelog]
or the companion package's `CHANGELOG.md` at the [release tag][release].

## Where to start

- Do not read this file in order. Pick one topic.
- Match the task to a topic folder containing `.ts` examples below.
- For API lookup, open the file whose title fits.
- For implementation or review, read that topic folder's `index.md` and relevant examples.
  For service definitions, also read the [service rules](./examples/01_effect/03_services/index.md).
  These indexes state rules the examples may not repeat.
- In each topic folder, the lowest-numbered file is the main example. Higher numbers show variations.
- `fixtures/` folders hold modules used by examples. They are not separate topics.
- Migrating existing v3 code? Go to [Migration](#migration) first.

## Identify the version

Check the app's lockfile before using a 4.2 API. Use matching versions of `effect` and `@effect/*` packages.

Use `Context.Service` classes for services and `Effect.fn` or `Effect.fnUntraced` for reusable effectful functions.
Use `Data.TaggedError` for local domain failures and `Schema.TaggedError` when the error needs a schema.

## Oxlint

The topic guidance follows the v4 rules in the [Effect TSGo Oxlint presets][oxlint-presets].
Use the app's lint config to check which rules and severities apply.
`recommended` enables the default rules. `strict` promotes those same rules to errors.
Category presets such as `style` and `effect-native` can enable more rules.
Check each rule's Effect version and examples in the [rule docs][oxlint-rules].

## Release requirements

- Use TypeScript 5.9 or newer with `strict` enabled. TypeScript 7 is recommended.
- Use Node 22.19 or newer for Node applications.
- Use Vitest 5 with `@effect/vitest` and `@effect/doctest`. Doctest also requires Vite `>=8.1.5 <9`.
- `@effect/sql-sqlite-node` uses `node:sqlite`.
- `@effect/platform-deno` requires Deno 2.9.3 or newer.
- `@effect/atom-react` requires React 19. `@effect/atom-solid` requires Solid 2. Replace `useAtomResource` with
  `useAtomValue` and match on the `AsyncResult`. Replace `RegistryContext.Provider` with
  `<RegistryContext value={registry}>` or `<RegistryProvider>`.
- `@effect/opentelemetry` requires OpenTelemetry JS SDK 3.x.
  See [sampling and SDK migration](./examples/08_observability/index.md#sampling-and-sdk-migration).

## Imports and stability

- Import grouped modules from `effect/<area>` and individual modules from `effect/<area>/<Module>`.
- Replace old `effect/unstable/*` imports with the published paths.
- Use `effect/http-api` for HTTP API modules, `effect/Arbitrary` for native property testing, and
  `effect/encoding` for encoding formats. Primitive helpers live at `effect/encoding/Base64`,
  `effect/encoding/Base64Url`, `effect/encoding/Hex`, and `effect/encoding/EncodingError`.
- Read the `@stability` tag on the module and the export. `stable` follows semver. `unstable` can break in
  minor releases. `experimental` can break in patch releases.
- Platform packages, SQL drivers, AI providers, and Vitest expose unstable APIs.
  The native and terminal Effect UI hosts are experimental.
- When publishing a library, keep unstable and experimental types out of more stable public signatures.
  The `maintainers` preset checks for these leaks.

## Other modules

- Use `effect/chat` for chat bots. Use the matching `@effect/chat-*` adapter for the chat service.
- Use `effect/jose` for signed or encrypted JWTs and their keys.
- Use `effect/crypto/Password` to hash and verify passwords.
- Use `effect/protobuf` for protobuf wire data and codecs built from descriptors. The module is experimental.
- Use `@effect/ai-amazon-bedrock` for Bedrock Converse. Use `effect/ai` for the shared `LanguageModel` API.
- To rebuild an empty projection from the local journal at startup, use
  `EventLog.layer(schema, handlers, { replay: true })` from `effect/eventlog`. Provide writers above that layer.

## Examples

Paths are relative to this file.

- **`examples/01_effect/`**: core Effect topics. Choose a subfolder:
  - [01_basics/](./examples/01_effect/01_basics/index.md): writing Effect code.
    - `01_effect-gen.ts`: using `Effect.gen`.
    - `02_effect-fn.ts`: using `Effect.fn` and `Effect.fnUntraced`.
    - `10_creating-effects.ts`: creating effects from values, sync, Promises, nullables, callbacks, and known errors.
  - [02_schema/](./examples/01_effect/02_schema/index.md): runtime schemas and domain models.
    - `10_schema-basics.ts`: decoded and encoded types, decoding, encoding, and boundary errors.
    - `20_primitives-composition.ts`: primitives, structs, collections, records, and template literals.
    - `25_deriving-schemas.ts`: deriving structs, tuples, and unions without copying definitions.
    - `30_optional-defaults.ts`: optional fields, `Option`, decoding defaults, and constructor defaults.
    - `40_unions-recursion.ts`: tagged unions, matching, and recursive schemas.
    - `50_validation-constructors.ts`: filters, refinements, brands, effectful validation, and constructors.
    - `60_transformations-codecs.ts`: transformations, codecs, key remapping, and flipping.
    - `65_context-middleware.ts`: decode and encode requirements, middleware, and deliberate fallbacks.
    - `70_classes-errors.ts`: branded IDs, classes, tagged models, and schema-backed errors.
    - `80_serialization-sensitive.ts`: JSON codecs, YAML decoding, and redacted values.
    - `90_tooling-errors.ts`: error formatting, JSON Schema, native arbitrary generation, equivalence, optics, and
      patches.
  - [03_services/](./examples/01_effect/03_services/index.md): services, config, crypto, and `FileSystem.glob`
    with `PathFilter` and `IgnoreFile`.
    - `01_service.ts`: `Context.Service` with `make` and a simple layer.
    - `10_reference.ts`: `Context.Reference` for config / defaults.
    - `20_layer-composition.ts`: `make`, `layerNoDeps`, and dependency wiring with `layer`.
    - `20_layer-unwrap.ts`: building layers from config / effects with `Layer.unwrap`.
  - [04_errors/](./examples/01_effect/04_errors/index.md): error handling.
    - `01_error-handling.ts`: default a missing port and reject invalid or reserved ports.
    - `10_catch-tags.ts`: report port errors at a CLI boundary with `Effect.catchTags`.
    - `20_reason-errors.ts`: handling a dependency's existing `reason` field with `catchReason` / `unwrapReason`.
   - [05_resources/](./examples/01_effect/05_resources/index.md): resource lifetimes, jobs by key with `FiberMap`,
     and scheduled refresh with `Resource.auto`.
    - `10_acquire-release.ts`: `Effect.acquireRelease` lifecycles.
    - `20_layer-side-effects.ts`: background tasks via `Layer.effectDiscard`.
    - `30_layer-map.ts`: keyed dynamic resources with `LayerMap.Service`.
  - [06_running/](./examples/01_effect/06_running/index.md): running programs.
    - `10_run-main.ts`: `NodeRuntime` / `BunRuntime` entrypoints.
    - `20_layer-launch.ts`: long-running apps with `Layer.launch`.
  - [07_pubsub/](./examples/01_effect/07_pubsub/index.md): broadcasting.
    - `10_pubsub.ts`: in-process event bus with `PubSub`.
- **`examples/03_stream/`**: Streams: effectful, pull-based sequences.
  - `10_creating-streams.ts`: streams from iterables, effects, pagination, async iterables, events, callbacks,
    Node readables.
  - `20_consuming-streams.ts`: transform and run streams (`map`, `flatMap`, `mapEffect`, `run*`).
  - `30_encoding.ts`: decode / encode with `Ndjson` and `SchemaBinary` channels.
    See [stream guidance](./examples/03_stream/index.md) for CSV, JSON arrays, XML, and archives.
- **`examples/04_integration/`**: bridging Effect into non-Effect code.
  - `10_managed-runtime.ts`: `ManagedRuntime` with Hono.
- **`examples/05_batching/`**: batching external requests.
  - `10_request-resolver.ts`: `Request.Class` + `RequestResolver`.
- **`examples/06_schedule/`**: retries, repeats, polling.
  - `10_schedules.ts`: build and compose `Schedule`s for `retry` / `repeat`.
    See [schedule guidance](./examples/06_schedule/index.md) for cron overlap policies.
- [07_datetime/](./examples/07_datetime/index.md): `DateTime` parsing, formatting, calendar math, and time zones.
  - `10_creating-and-formatting.ts`: parse inputs, use Clock-backed current time, format ISO values.
  - `20_time-zones.ts`: attach IANA zones, use `CurrentTimeZone`, and build zoned date values.
- [08_observability/](./examples/08_observability/index.md): fiber waits with `Supervisor`, logging, OTLP, and metrics.
  - `10_logging.ts`: configure loggers and log-level filtering.
  - `20_otlp-tracing.ts`: Otlp tracing + log export layer.
- [09_testing/](./examples/09_testing/index.md): testing with `@effect/vitest`, including cancellation with `Deferred`.
  - `10_effect-tests.ts`: `it.effect` tests.
  - `20_layer-tests.ts`: testing services with shared layers.
- [10_predicate/](./examples/10_predicate/index.md): runtime type guards and matching with `Filter`.
  - `01_basics.ts`: use and compose built-in `Predicate` guards.
- [40_sql/](./examples/40_sql/index.md): repositories, migrations, and `SqlClient.batch` transaction semantics.
  - `10_basics.ts`: build a schema-backed SQLite repository with `Model`, `SqlModel`, and `SqlSchema`.
- [50_http-client/](./examples/50_http-client/index.md): outgoing HTTP.
  - `10_basics.ts`: fetch external APIs with `HttpClient` and preserve HTTP, missing, body, and schema failures.
- [51_http-server/](./examples/51_http-server/index.md): schema-first HTTP APIs.
  - `10_basics.ts`: define `HttpApi`, implement handlers, secure with middleware, serve, derive a typed client.
  - `20_testing.ts`: test handlers through an in-memory typed client with `HttpApiTest`.
  - `fixtures/`: api / domain / server modules backing the example.
- **`examples/52_graphql/`**: experimental GraphQL clients.
  Start with the [topic index](./examples/52_graphql/index.md).
  - `10_basics.ts`: generated operations, HTTP transport, and cursor pagination.
  - `20_testing.ts`: replace client operations with typed test handlers.
  - `30_batching.ts`: batch entity lookups with `GraphQLResolver`.
  - `40_aliased-batching.ts`: batch lookups through aliased fields.
  - `50_errors-and-retries.ts`: errors, rate limits, and retry policies.
- [60_child-process/](./examples/60_child-process/index.md): file descriptors, exit codes, and terminating signals.
  - `10_working-with-child-processes.ts`: collect output, compose pipelines, stream long-running commands.
- **`examples/70_cli/`**: CLI applications.
  - `10_basics.ts`: typed args / flags and subcommand handlers.
- [71_ai/](./examples/71_ai/index.md): models, tool output, and MCP input requests.
  - `10_language-model.ts`: `LanguageModel` for text, schema objects, and streaming.
  - `20_tools.ts`: define tools and toolkits, implement handlers.
  - `30_chat.ts`: two turns in one chat and a tool loop with a turn limit.
  - `fixtures/`: supporting domain module.
- [80_cluster/](./examples/80_cluster/index.md): distributed applications, message storage, and RPC over stdio.
  - `10_entities.ts`: define entity RPCs and run them in a cluster.
- [90_ui/](./examples/90_ui/index.md): Effect UI components, queries, host-specific views, and testing.
  Start with [a note title editor](./examples/90_ui/01_basics/01_component.ts).

## Final consistency audit

Before finishing an Effect implementation or review, check the whole change for:

- Native APIs that bypass an Effect capability or explicit dependency. See the
  [service rules](./examples/01_effect/03_services/index.md).
- Public service methods that require internal dependencies, Layers provided inside reusable Effect code,
  and type assertions that hide missing services or possible failures.
- Floating or nested Effects, Promises in the success channel, and cleanup that needs a scope.
- `catch` handlers that discard failures or only log, render, or set metadata.
- Error wrappers that only rename an error, mark a module boundary, or shorten an error union.
- `Effect.tryPromise` or `Effect.try` used without a specific failure that callers recognize and can handle.
- `catch` callbacks that replace recognized errors instead of returning the original values.
- Unknown errors returned from `catch` instead of thrown as defects.
- Re-checking typed errors as `unknown`, or using `catchDefect` / `orDie` to hide a failure callers should handle.
- Cleanup that hides a failure that must be reported or replaces the original result.
- Missing, empty, malformed, partial, and complete outcomes that callers need
  to distinguish.
- Normalizing or exposing opaque or redacted values.
- Pure transformations that depend on Effect or output.
- One-use Effect wrappers, copied result types, or tests that check code structure instead of public behavior.
- Repeated tests that should use tables, and missing tests for boundaries, cleanup,
  or keeping values exactly as received.

## Migration

To move from v3 to v4, start with the [migration guide](./migration/MIGRATION.md).
It explains versions, merged packages, release import paths, and API stability. It links to:

- `migration/v3-to-v4.md`: import and API rename maps.
- `migration/services.md`: `Context.Tag` → `Context.Service`.
- `migration/cause.md`: flattened `Cause` structure.
- `migration/error-handling.md`: `catch*` renamings.
- `migration/forking.md`: renamed fork combinators and new options.
- `migration/yieldable.md`: explicit conversions for values that no longer implement Effect.
- `migration/generators.md`: `Effect.gen` passing `this`.
- `migration/fiber-keep-alive.md`: automatic process lifetime management.
- `migration/layer-memoization.md`: layer memoization across `Effect.provide`.
- `migration/fiberref.md`: `FiberRef` → `Context.Reference`.
- `migration/runtime.md`: `Runtime<R>` removed.
- `migration/scope.md`: `Scope` changes.
- `migration/equality.md`: equality changes.
- `migration/schema.md`: Schema v4 migration, including `Redacted`, template literal, and record behavior notes.

[release]: https://github.com/Effect-TS/effect/releases/tag/effect@4.2.0
[changelog]: https://github.com/Effect-TS/effect/blob/effect@4.2.0/packages/effect/CHANGELOG.md#420
[upgrade]: https://effect.website/blog/releases/effect/42/#upgrade-notes
[oxlint-presets]: https://github.com/Effect-TS/tsgo/tree/4557ae1c48589ee56d8a8317a99b671c8c91589a/oxlint-presets
[oxlint-rules]: https://github.com/Effect-TS/tsgo/tree/4557ae1c48589ee56d8a8317a99b671c8c91589a/docs/rules
