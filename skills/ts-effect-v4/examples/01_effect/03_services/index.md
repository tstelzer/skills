## Writing Effect services

Declare services as classes extending `Context.Service`. Pass the class as the first type argument.
Use stable keys that name the package, module path, and service.

Put service construction in `make`. Prefer the `Context.Service` `make` option;
a static `make` effect or a named module export also keeps construction separate.
Get implementation dependencies in `make` and capture them in service methods.
Leave caller-owned requirements such as the current request on those methods.
Expose `layer` with the service's usual dependencies. For example:
`static readonly layer = Layer.effect(this, this.make).pipe(Layer.provide(Database.layer))`.
When a caller needs different wiring, expose `layerNoDeps = Layer.effect(this, this.make)`
and build `layer` from it. When there are no dependencies to wire, use `layer = Layer.effect(this, this.make)`.

Inline construction in a layer only for a tiny service that takes a
couple of simple lines. Anything more complex must use a separate `make`.
Apply the same split to variants such as `makeMemory` and `layerMemory`.
Use `Context.isServiceNotFoundError` to identify a missing-service defect and read its `key`.

`Context.Service` does not make dependencies explicit by itself. Do not read
or mutate `process.env`, time, randomness, platform state, or other globals
inside a service implementation or test. Put ambient inputs in a service
requirement, `Context.Reference`, `Config`, or explicit layer options.

Before using `node:*` or a runtime global, check for an Effect capability.
Use `FileSystem` and `Path` for files, `Clock` or `DateTime` for time, `Random`
or `SecureRandom` for randomness, and `Config` for environment values. Use
`HttpClient` for requests, `Effect.log` for logs, and `Effect.sleep` or `Schedule`
for timers. Leave these requirements visible until the application supplies them. Add
`NodeServices.layer` or another platform layer at the application boundary.

Use a native API when the Effect capability cannot provide required semantics,
such as a specific file-open flag. Keep the native call narrow and record why
the capability is insufficient.

For pure code, check the `Array`, `Record`, and `String` modules for helpers with
the types and behavior you need. Check differences in inputs and results before replacing a native call.
Wrap overloaded `String` helpers passed as callbacks so the array index is not taken as an argument:
`names.map((name) => String.slice(name, 0, 3))`.

Let `Config.withDefault` and `Config.option` handle absent values. Invalid
input and source errors still fail. Put defaults on children of `Config.all`
to preserve supplied values; a default on the group replaces the whole group.
For TOML configuration files, `Toml.parse` from `effect/encoding` accepts TOML 1.1.
For example, `start = 13:37` decodes to a `start` value of `"13:37:00"`.

Merge independent layers. Wire dependencies with `Layer.provide`, or use
`Layer.provideMerge` when the dependency should also be exposed. `Layer.mergeAll`
builds layers in parallel and cannot supply one sibling layer to another.

Provide the composed layers once at the entry point. Pass an array for independent layers.
Reuse the same layer value under that enclosing `Effect.provide` to share its services.
When building layers manually, `Layer.forkMemoMap(parent, { fresh: [cacheLayer] })` rebuilds `cacheLayer`
in the child on first use. Other layers can still reuse parent entries.
For an inline single service use `Effect.provideService`, or `Effect.provideServiceEffect`
when the service comes from an Effect. Keep Layers for shared or scoped services.

### Crypto and platform services

Import crypto families from `effect/crypto`. Use `SecureRandom` for secure
random bytes and UUIDs, `Digest` for hashes, `Mac` for message authentication,
and `Aead` for authenticated encryption. Other families include `Signature`,
`Kdf`, `KeyAgreement`, `KeyWrap`, and `Cipher`.

Provide crypto explicitly at the application boundary. `NodeServices.layer`
does not include it. Use `NodeCrypto.layer` or a family layer such as
`NodeCrypto.layerDigest`; Bun, Deno, and browser packages provide matching
crypto layers. Core families also expose `layerWebCrypto` through the
configurable `WebCrypto` reference.

```ts
import { NodeCrypto } from "@effect/platform-node"
import { Effect } from "effect"
import { Digest } from "effect/crypto"

const hash = Effect.gen(function*() {
  const digest = yield* Digest.Digest
  return yield* digest.digestHex(Digest.sha256, new TextEncoder().encode("hello"))
}).pipe(Effect.provide(NodeCrypto.layerDigest))
```

Keep keys opaque. Secret and private key schemas require `{ allowEncode: true }`
to export key material. Mock the required crypto service with `Layer.mock` in tests.
For ML-DSA signatures, use `Signature.mlDsa44`, `mlDsa65`, or `mlDsa87`. `KeyFormat` supports SPKI
public keys and PKCS#8 private keys; the runtime must support ML-DSA.

Use `FileSystem.lstat` to inspect a symlink itself. Custom filesystem services
must supply `lstat` and `readDirectoryEntries`; `FileSystem.make` derives `glob`.
Handle `DirectoryNotEmpty` in exhaustive `PlatformError.SystemErrorTag` matches.
Get `path` with `yield* Path.Path`, then use `path.resolveWithin(root, input)`
to reject paths that leave the root. This checks path segments, not symlinks.

`fs.glob(input, { root })` takes a `PathFilter.Input`; only `root` belongs in the optional second argument.
Use `/` in patterns. Replace the old `exclude` option with `!` patterns. Set `dot` on the selection:

```ts
const sources = PathFilter.select(["src/**/*.ts", "!**/*.test.ts"], { dot: true })
const filter = PathFilter.restrict(sources, IgnoreFile.gitignore(ignoreText))
const files = yield* fs.glob(filter, { root })
```

Import `PathFilter` and `IgnoreFile` from `effect`. Test a rule set without disk access with
`PathFilter.excludes(filter, "src/main.ts")`. The last matching rule wins unless an exclusion blocks descent.
Use `PathFilter.exclude("dist", { subtree: "inherit" })` to let a later rule include a child.
`PathFilter` is unstable. The experimental `IgnoreFile.dockerignore(text)` returns a `Result`;
`IgnoreFile.gitignore(text)` returns the filter directly.

Use `Host`, `Dns`, and `AddressResolver` from `effect/net` for host parsing and
name resolution. Runtime packages provide the DNS implementations.
