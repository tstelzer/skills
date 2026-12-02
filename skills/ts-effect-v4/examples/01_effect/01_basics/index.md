## Writing `Effect` code

Use `Effect.gen` for inline sequences and combinators for single steps. Use
`Effect.fn("name")` for reusable functions with tracing. Use `Effect.fnUntraced`
when the function needs no span. Pass combinators as arguments after the function body.
Use `Effect.fn("name", { captureStackTrace: false })` to keep the span and definition location
while skipping the call-site stack capture.

- Use `yield*` to run an Effect in a generator. Use `return yield*` to return its result
  or end a branch with an Effect that never succeeds. Yield a tagged error directly.
- Use `Effect.promise` or `Effect.tryPromise` for Promise APIs, and `Effect.callback` for callback APIs.
  Use `Effect.sync` for synchronous work. For throws and rejections, follow the [error rules](../04_errors/index.md).
- Run Effects at the application boundary. Inside Effect code, compose them with `yield*` or combinators.
  When an imperative callback must run an Effect, capture the context with `Effect.context` and use `Effect.run*With`.

Pass `{ self: this }` before the generator body when `Effect.fnUntraced` or
`Effect.fnUntracedEager` needs to bind `this`.

Convert `Option` and `Result` with `Effect.fromOption` and `Effect.fromResult`
before yielding or passing them to Effect combinators.

### Choose the direct combinator

- Use `map` for a pure transform, `flatMap` for a dependent Effect, `andThen` to sequence an
  independent Effect, and `tap` to run a follow-up Effect and keep the original value.
- Use `as` for a constant, `asVoid` to drop a result, and `asSome` to wrap it in `Option.some`.
  Use `Effect.void` or `Effect.undefined` for the corresponding success type.
- Use `flatten` to join nested Effects and `zipWith` to combine independent results.
  Use `Effect.result`, `Effect.option`, `Effect.isSuccess`, or `Effect.isFailure`
  when the caller needs the outcome as a value.
- Use `Effect.forEach` to run one Effect per item and `Effect.all` for a collection of Effects.
  Set the intended concurrency explicitly. Both run sequentially by default.

Read partition results as `[passes, fails]` and separated Results as
`[successes, failures]`. This applies to `Array`, `Chunk`, `Effect`, `Record`,
and `Option.partitionMap`. `Array.partition`, `Chunk.partition`, and
`Record.partition` take Result-returning filters. Adapt boolean predicates
with `Filter.fromPredicate`.

Keep deterministic transformations pure. A renderer, encoder, comparison, or
data reshaping function should return data when it has no effectful failure or
dependency. Write, send, or log that data at the boundary.

Expose parameterless Effects and Streams as values. Both run lazily.
Keep a function when calling it must create a fresh value or read fresh input before execution.
