/**
 * @title Using Effect.fn and Effect.fnUntraced
 */
import { Config, Data, Effect } from "effect"

export class InvalidBatchSize extends Data.TaggedError("InvalidBatchSize")<{
  readonly size: number
}> {}

// This check needs no tracing span.
export const validateBatchSize = Effect.fnUntraced(
  function*(size: number): Effect.fn.Return<number, InvalidBatchSize> {
    if (!Number.isInteger(size) || size <= 0) {
      return yield* new InvalidBatchSize({ size })
    }
    return size
  }
)

// The named function records a span for each setting it reads.
export const readBatchSize = Effect.fn("readBatchSize")(function*(key: string) {
  const size = yield* Config.Number(key)
  return yield* validateBatchSize(size)
})
