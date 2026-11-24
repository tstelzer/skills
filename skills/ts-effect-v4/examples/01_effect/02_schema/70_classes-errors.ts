/**
 * @title Branded IDs, classes, tagged models, and errors
 *
 * Use a brand to give a string ID its own type. Use Class when values need
 * methods or class instances.
 */
import { Effect, Schema } from "effect"

export const AccountId = Schema.NonEmptyString.pipe(Schema.brand("AccountId"))
export type AccountId = typeof AccountId.Type

export class User extends Schema.Class<
  User,
  { readonly brand: unique symbol }
>("app/User")({
  id: AccountId,
  givenName: Schema.NonEmptyString,
  familyName: Schema.NonEmptyString
}) {
  get displayName(): string {
    return `${this.givenName} ${this.familyName}`
  }
}

export const exampleUser = User.make({
  id: AccountId.make("account_1"),
  givenName: "Ada",
  familyName: "Lovelace"
})

export class Admin extends User.extend<Admin>("app/Admin")({
  permissions: Schema.Array(Schema.String)
}) {}

export class Created extends Schema.TaggedClass<
  Created,
  { readonly brand: unique symbol }
>()("Created", { user: User }) {}

export class Deleted extends Schema.TaggedClass<
  Deleted,
  { readonly brand: unique symbol }
>()("Deleted", { id: AccountId }) {}

export const UserEvent = Schema.Union([Created, Deleted])

export class UserNotFound extends Schema.TaggedError<
  UserNotFound,
  { readonly brand: unique symbol }
>()("UserNotFound", { id: AccountId }) {}

export class InvalidUser extends Schema.Error<
  InvalidUser,
  { readonly brand: unique symbol }
>("InvalidUser")({
  message: Schema.NonEmptyString
}) {}

declare const loadUser: (id: AccountId) => Effect.Effect<User, UserNotFound>

export const loadOptionalUser = (id: AccountId) =>
  loadUser(id).pipe(
    Effect.catchTag("UserNotFound", () => Effect.succeed(null))
  )

// Use instanceOf for an existing native or third-party class. Use declare only
// when no built-in schema or instanceof check can describe the value.
export const NativeUrl = Schema.instanceOf(URL)

export class Email extends Schema.String.check(Schema.isPattern(/^[^@]+@[^@]+$/)) {
  static readonly decodeUnknown = Schema.decodeUnknownEffect(this)
}

export const UrlLike = Schema.declare(
  (input): input is { readonly href: string } =>
    typeof input === "object" &&
    input !== null &&
    "href" in input &&
    typeof input.href === "string",
  { expected: "an object with an href field" }
)
