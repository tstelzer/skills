/**
 * @title Handling a missing port setting
 */
import { Effect, Schema } from "effect"
import { decodePort } from "../02_schema/60_transformations-codecs.ts"

export class ReservedPort extends Schema.TaggedError<ReservedPort>()(
  "ReservedPort",
  { port: Schema.Int }
) {}

export const loadPort = Effect.fnUntraced(function*(input: string | undefined) {
  if (input === undefined) return 3000

  const port = yield* decodePort(input)
  if (port < 1024) return yield* new ReservedPort({ port })
  return port
})
