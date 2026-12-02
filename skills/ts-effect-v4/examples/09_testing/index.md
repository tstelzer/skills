## Testing Effect programs

Use Vitest 5 and the same version of `effect` and `@effect/vitest`.

Use `it.effect` for Effect workflows and `it.live` only when the test requires
live runtime services. Plain Vitest callbacks leave returned Effects unevaluated.
Build fixtures with layers and scoped Effect resources.
Do not patch `process.env`, use raw filesystem promises, or manage cleanup with
manual `try` / `finally`.

Use `it.effect.each` for repeated success and failure cases. Compare complete
values when practical. Assert error tags and structured fields instead of
messages or implementation calls.

Test public behavior. Do not add tests for pass-through Effect wrappers. At an
external boundary, cover the distinct missing, empty, malformed, partial,
cleanup, and exact-value-preservation cases that affect callers.

Use `Deferred` when a test must interrupt work at a specific point. Have the worker signal `started` when it
enters the operation and `cleanedUp` when its cleanup finishes. In the test, await `started`, interrupt the fiber,
then check `Deferred.isDone(cleanedUp)`. A sleep cannot tell you whether the worker reached the operation.

To test that two calls overlap, make the first wait on a closed `Latch`. Open it when the second call arrives.
If the code runs them one at a time, the second call cannot open the latch.

For property tests, pass Schemas or native `Arbitrary` values to `it.prop` or
`it.effect.prop`. Set run options under `arbitrary`. See the
[Arbitrary guide](https://github.com/Effect-TS/effect/blob/effect@4.2.0/packages/effect/ARBITRARY.md).

Read `diagnostics` when `Arbitrary.SampleError` or `Arbitrary.Exhausted` reports that it ran out of tries.
The list can point to an unsupported pattern and its path in the schema. For a string failure that no longer
replays after the upgrade, run the property again and save the new replay token.

Use `arbitrary: { concurrency: n }` for independent, repeatable Effect properties.
The default is `1`; shrinking and replay stay sequential. Synchronous `it.prop`
callbacks return `boolean | void`. Use `it.effect.prop` for Effect callbacks.

Import native generators from `effect/Arbitrary` or the `effect` barrel.
Use `Arbitrary.configureGlobal` for shared run and sampling defaults. Per-call options take precedence;
`Arbitrary.configureGlobal({})` resets the built-in defaults.
For schema assertions, use `TestSchema` from `effect/testing`. Its Effect helpers
`succeedEffect`, `failEffect`, and `verifyRoundTripEffect` use the calling test's
services, clock, and interruption. The module is marked `@stability unstable`.
Replace the prerelease `verifyLosslessTransformation` name with `verifyRoundTrip`.

Provide `TestConsole.layer` to capture console calls. Read `warnLines`, `infoLines`, `debugLines`, or `traceLines`
from `TestConsole` in `effect/testing` to check the arguments passed to that console method.

For interactive CLI prompts, provide `TestTerminal.layer()` from `effect/testing`. Queue text or keys with
`TestTerminal.inputText` or `inputKey` before running the prompt. Read `TestTerminal.output` for displayed text.
By default, a prompt that exhausts scripted input fails with `Terminal.QuitError`.
