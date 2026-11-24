/**
 * @title Using Effect.gen
 *
 * Use yield* to get a service and run its effect.
 */
import { Effect, FileSystem } from "effect"

export const readReadme = Effect.gen(function*() {
  const files = yield* FileSystem.FileSystem
  return yield* files.readFileString("README.md")
})
