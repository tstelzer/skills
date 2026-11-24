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

Choose cleanup semantics as part of the operation contract:

- Preserve cleanup failures when cleanup is part of the result.
- Ignore them only for a named best-effort path where the original result must
  win.
- Use `onError` when cleanup only needs the failure cause. Use `onExit` when cleanup needs both outcomes.
- Do not use `orDie` for expected cleanup failures.
- When probing for `NotFound`, `AlreadyExists`, or another expected condition,
  catch only that condition.
