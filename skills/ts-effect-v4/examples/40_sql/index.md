## Working with SQL databases

Use the `effect/sql` modules together with a driver package such as
`@effect/sql-sqlite-node` to access SQL databases. Define domain models with
`Model.Class` to derive schemas for the database and JSON boundaries, run
migrations, and write type-safe queries.

`@effect/sql-sqlite-node` uses `node:sqlite`. Use Node 22.19 or newer.
`@effect/sql-pg` uses Effect's PostgreSQL client; it no longer exposes a `pg` client or accepts `pg` pool options.
Inspect `SqlError.reason` for structured failures such as `UniqueViolation`.

Import the generic filesystem migration loader from `effect/sql/MigratorFileSystem`.
Driver migrators also export `fromFileSystem`, except the React Native adapter.

Narrow row arrays with `Array.isReadonlyArrayNonEmpty` before `sql.insert` or
`sql.updateValues`. Both require at least one row.

Get `sql` with `yield* SqlClient.SqlClient`. Use `sql.afterCommit(...)` for work
that must wait for the outermost transaction to commit. Outside a transaction
it runs immediately. Use
`SqlClient.BeginTransaction` to set a top-level transaction's opening statement;
nested transactions still use savepoints.

### Batch statements on one connection

Use `sql.batch` when statement order matters. Each slot in the returned tuple keeps its statement's row type.
For example, set a transaction-local value before a PostgreSQL query whose row policy reads it:

```ts
import { Effect, Schema } from "effect"
import { SqlClient } from "effect/sql"

const decodeProjects = Schema.decodeUnknownEffect(Schema.Array(Schema.Struct({ name: Schema.String })))

const projectsFor = Effect.fn("Projects.forOrganization")(function*(organizationId: string) {
  const sql = yield* SqlClient.SqlClient
  const [, rows] = yield* sql.batch([
    sql`SELECT set_config('app.organization_id', ${organizationId}, true)`,
    sql`SELECT name FROM projects ORDER BY name LIMIT 50`
  ])
  return yield* decodeProjects(rows)
})
```

PostgreSQL and libSQL run the batch atomically in one round trip. Drivers without native batching run each
statement in sequence. Use `sql.withTransaction(sql.batch(statements))` when those statements must commit together.
Inside a transaction, the batch uses its connection. An empty batch returns `[]` without acquiring one.

Set `connectRetrySchedule` on `PgClient` or `PgPool` to retry transient connection failures during checkout,
before any statement is sent. It does not replay a failed statement. Read `yield* pg.poolStats` on `PgClient.PgClient`:
`pending` counts waiting borrowers; `acquiring` counts acquisitions in flight. Hand-built `Pool.Stats`
snapshots must include `acquiring`, even when it is zero.
