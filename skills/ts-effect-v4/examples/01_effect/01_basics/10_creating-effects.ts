/**
 * @title Creating effects from common sources
 *
 * Learn how to create effects from various sources, including plain values,
 * synchronous code, Promise APIs, optional values, and callback-based APIs.
 */
import { Effect, Schema } from "effect"

// The Promise client rejects with this error.
class UserNotFound extends Schema.TaggedError<
  UserNotFound,
  { readonly brand: unique symbol }
>()("UserNotFound", { userId: Schema.Int }) {}

// Some request fields are optional and may be absent.
const requestHeaders = new Map<string, string>([
  ["x-request-id", "req_1"]
])

// `Effect.succeed` wraps values you already have in memory.
export const fromValue = Effect.succeed({ env: "prod", retries: 3 })

// `Effect.sync` leaves thrown errors as defects. Use it when the application
// has no recovery for them. Use Effect capabilities for time or platform state.
export const fromSyncComputation = Effect.sync(
  () => new Map<string, string>()
)

// Schema decoding reports invalid JSON as SchemaError.
const JsonText = Schema.fromJsonString(Schema.Unknown)
export const parsePayload = Schema.decodeEffect(JsonText)

// This caller can handle a malformed URL. Preserve the original TypeError.
export const parseUrl = Effect.fn("parseUrl")((input: string) =>
  Effect.try({
    try: () => new URL(input),
    catch: (error) => {
      if (error instanceof TypeError) return error
      throw error
    }
  })
)

const users = new Map<number, { readonly id: number; readonly name: string }>([
  [1, { id: 1, name: "Ada" }],
  [2, { id: 2, name: "Lin" }]
])

// A small Promise client for this example.
const lookupUser = (userId: number) => {
  const user = users.get(userId)
  return user === undefined
    ? Promise.reject(UserNotFound.make({ userId }))
    : Promise.resolve(user)
}

const isUserNotFound = Schema.is(UserNotFound)

// This caller has no recovery for lookup failures, so they stay defects.
export const fetchRequiredUser = Effect.fn("fetchRequiredUser")(
  (userId: number) => Effect.promise(() => lookupUser(userId))
)

// This caller can handle a missing user. Expose the client's original error.
export const fetchUser = Effect.fn("fetchUser")((userId: number) =>
  Effect.tryPromise({
    try: () => lookupUser(userId),
    catch: (error) => {
      if (isUserNotFound(error)) return error
      throw error
    }
  })
)

// `Effect.fromNullishOr` turns nullable values into a typed effect.
export const fromNullishHeader = Effect.fromNullishOr(
  requestHeaders.get("x-workspace-id")
)

// `Effect.callback` wraps callback-style asynchronous APIs.
export const fromCallback = (target: EventTarget) =>
  Effect.callback<void>((resume) => {
    const onReady = () => resume(Effect.void)
    target.addEventListener("ready", onReady, { once: true })

    // Remove the listener if the Effect is interrupted before it fires.
    return Effect.sync(() => target.removeEventListener("ready", onReady))
  })
