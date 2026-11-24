/**
 * @title Composing services with the Layer module
 *
 * Build focused service layers, then compose them with `Layer.provide` and
 * `Layer.provideMerge` based on what services you want to expose.
 */

import { PgClient } from "@effect/sql-pg"
import { Config, Context, Effect, Layer } from "effect"
import { SqlClient, SqlError } from "effect/sql"

// Define a layer for the SqlClient service
export const SqlClientLayer: Layer.Layer<
  PgClient.PgClient | SqlClient.SqlClient,
  Config.ConfigError | SqlError.SqlError
> = PgClient.layerConfig({
  url: Config.Redacted("DATABASE_URL")
})

export class UserRepository extends Context.Service<UserRepository, {
  readonly hasUsers: Effect.Effect<boolean, SqlError.SqlError>
}>()("myapp/UserRepository", {
  make: Effect.gen(function*() {
    const sql = yield* SqlClient.SqlClient

    const hasUsers = sql`SELECT 1 FROM users LIMIT 1`.pipe(
      Effect.map((rows) => rows.length > 0),
      Effect.withSpan("UserRepository.hasUsers")
    )

    return { hasUsers }
  })
}) {
  // Keep the SqlClient requirement visible until dependencies are provided.
  static readonly layerNoDeps = Layer.effect(this, this.make)

  // Expose only UserRepository after providing its database dependency.
  static readonly layer = this.layerNoDeps.pipe(
    Layer.provide(SqlClientLayer)
  )

  // Expose both UserRepository and SqlClient.
  static readonly layerWithSqlClient = this.layerNoDeps.pipe(
    Layer.provideMerge(SqlClientLayer)
  )
}
