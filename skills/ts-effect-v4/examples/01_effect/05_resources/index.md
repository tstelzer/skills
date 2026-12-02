## Managing resources and `Scope`s

Learn how to safely manage resources in Effect using `Scope`s and finalizers.

Use `acquireRelease`, `acquireUseRelease`, `Scope`, and scoped platform helpers
to bind resource lifetimes to Effect. Use `Effect.acquireDisposable` when the resource
implements `Symbol.dispose` or `Symbol.asyncDispose`. Use `Effect.abortSignal`
when cancellation should follow the scope. Closing the scope aborts the signal.

Use `Scope.Closeable` when closing a scope explicitly. `Scope.make` and
`Scope.fork` return closeable scopes. `Scope.close` runs finalizers
uninterruptibly. Use `Scope.makeUnsafe` when an imperative boundary needs a
scope synchronously.

Use `Semaphore.takeScoped` to hold permits until the current scope closes.
Waiting can be interrupted; acquired permits are released with the scope.

`LayerMap` skips preloading keys whose idle TTL is zero, including the default.
Set a non-zero `idleTimeToLive` when startup must validate preloaded resources.
For a single reloadable layer, `LayerRef.make` and `LayerRef.Service` include the build error in the
construction error type when `preload` can be `true`. Without preloading, failure occurs on first use.

Use `FiberMap` for jobs you replace or cancel by key. For example, keep reminder jobs by channel ID:

```ts
const reminders = yield* FiberMap.make<string>()
// On a schedule change:
yield* FiberMap.run(reminders, channelId, sendReminders(schedule))
// On channel deletion:
yield* FiberMap.remove(reminders, channelId)
```

Replacing a job interrupts the old one without waiting for its cleanup. If the jobs must not overlap,
handle changes for that key in order and await `FiberMap.remove` before starting the next job.
Closing the map's scope interrupts the remaining jobs.

Use `Resource.auto(loadIndex, Schedule.spaced("3 hours"))` to refresh a shared search index in the background.
Create the resource once in the service's `make`. Handlers read it with `Resource.get(index)`.
If the first load fails, reads fail until a refresh succeeds. If a later load fails, reads keep the last good index.

Choose cleanup semantics as part of the operation contract:

- Preserve cleanup failures when cleanup is part of the result.
- Ignore them only for a named best-effort path where the original result must
  win.
- Use `onError` when cleanup only needs the failure cause. Use `onExit` when cleanup needs both outcomes.
- Do not use `orDie` for expected cleanup failures.
- When probing for `NotFound`, `AlreadyExists`, or another expected condition,
  catch only that condition.
