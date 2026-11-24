# Forking: Renamed Combinators and New Options

The `fork*` family of combinators has been renamed in v4 for clarity, and all
variants now accept an options object for controlling fiber startup behavior.

## Renamings

| v3                            | v4                  | Description                                  |
| ----------------------------- | ------------------- | -------------------------------------------- |
| `Effect.fork`                 | `Effect.forkChild`  | Fork as a child of the current fiber         |
| `Effect.forkDaemon`           | `Effect.forkDetach` | Fork detached from parent lifecycle          |
| `Effect.forkScoped`           | `Effect.forkScoped` | Fork tied to the current `Scope` (unchanged) |
| `Effect.forkIn`               | `Effect.forkIn`     | Fork in a specific `Scope` (unchanged)       |
| `Effect.forkAll`              | —                   | Removed                                      |
| `Effect.forkWithErrorHandler` | —                   | Removed                                      |

## `Effect.fork` → `Effect.forkChild`

**v3**

```ts
import { Effect } from "effect"

const fiber = Effect.fork(myEffect)
```

**v4**

```ts
import { Effect } from "effect"

const fiber = Effect.forkChild(myEffect)
```

## `Effect.forkDaemon` → `Effect.forkDetach`

**v3**

```ts
import { Effect } from "effect"

const fiber = Effect.forkDaemon(myEffect)
```

**v4**

```ts
import { Effect } from "effect"

const fiber = Effect.forkDetach(myEffect)
```

## Fork Options

In v4, `forkChild`, `forkDetach`, `forkScoped`, and `forkIn` all accept an
optional options object with the following fields:

```ts
{
  readonly startImmediately?: boolean | undefined
  readonly uninterruptible?: boolean | "inherit" | undefined
}
```

- With `startImmediately: true`, the new fiber runs until it first waits, yields, or finishes.
  The forking fiber then continues. By default, the fork returns before the new fiber runs.
- The new fiber starts interruptible by default. Use `uninterruptible: true` to start it in an
  uninterruptible region. Use `uninterruptible: "inherit"` to copy the forking fiber's current setting.

`forkChild` ties the new fiber to its parent. `forkIn` and `forkScoped` tie it to a scope.
When another fiber closes that scope, the close interrupts the forked fiber and waits for cleanup.
Uninterruptible work can delay the close. A fiber can close its own scope without waiting on itself.

**Usage as data-last (curried)**

```ts
import { Effect } from "effect"

const fiber = myEffect.pipe(
  Effect.forkChild({ startImmediately: true })
)
```

**Usage as data-first**

```ts
import { Effect } from "effect"

const fiber = Effect.forkChild(myEffect, { startImmediately: true })
```

## Removed Combinators

**`Effect.forkAll`** and **`Effect.forkWithErrorHandler`** have been removed in
v4. For `forkAll`, fork effects individually with `forkChild` or use
higher-level concurrency combinators. For error handling on forked fibers,
observe the fiber's result via `Fiber.join` or `Fiber.await`.
