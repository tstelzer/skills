import { DateTime, Effect, Layer, Redacted } from "effect"
import { Authorization, CurrentUser, Unauthorized } from "../api/Authorization.ts"
import { User, UserId } from "../domain/User.ts"

// Demo credentials identify one fixed user in this walkthrough.
const fixedTimestamp = DateTime.makeUnsafe("2026-01-01T00:00:00Z")
const devUser = new User({
  id: UserId.make("bf3dbe33-0ad2-4c9c-9c9e-733e57bdcbee"),
  name: "Dev User",
  email: "dev@acme.com",
  createdAt: fixedTimestamp,
  updatedAt: fixedTimestamp
})

// Keep the middleware implementation on the server so clients can import its
// service definition without importing server code.
const demoAuthorization = Authorization.of({
  bearer: Effect.fn(function*(httpEffect, { credential }) {
    // Validate the token and return an Unauthorized error if it's invalid.
    const token = Redacted.value(credential)
    if (token !== "dev-token") {
      return yield* new Unauthorized({ message: "Missing or invalid bearer token" })
    }

    // Provide the current user to the rest of the stack. This will be
    // available in any endpoint or middleware that runs after this one.
    return yield* Effect.provideService(httpEffect, CurrentUser, devUser)
  })
})

export const AuthorizationLayer = Layer.succeed(Authorization, demoAuthorization)
