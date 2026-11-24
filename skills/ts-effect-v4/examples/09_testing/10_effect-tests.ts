/**
 * @title Testing Effects with it.effect.each and TestClock
 */
import { assert, it } from "@effect/vitest"
import { Effect, Fiber } from "effect"
import { TestClock } from "effect/testing"
import { validateBatchSize } from "../01_effect/01_basics/02_effect-fn.ts"

it.effect.each([
  { size: 1, expected: 1 },
  { size: 8, expected: 8 },
  { size: 0, expected: "InvalidBatchSize" },
  { size: -1, expected: "InvalidBatchSize" },
  { size: 1.5, expected: "InvalidBatchSize" }
])("checks batch size $size", ({ size, expected }) =>
  Effect.gen(function*() {
    const result = yield* validateBatchSize(size).pipe(Effect.match({
      onSuccess: (value) => value,
      onFailure: (error) => error._tag
    }))
    assert.strictEqual(result, expected)
  }))

it.effect("controls time with TestClock", () =>
  Effect.gen(function*() {
    const fiber = yield* Effect.forkChild(
      Effect.sleep(60_000).pipe(Effect.as("done"))
    )
    yield* TestClock.adjust(60_000)
    assert.strictEqual(yield* Fiber.join(fiber), "done")
  }))
